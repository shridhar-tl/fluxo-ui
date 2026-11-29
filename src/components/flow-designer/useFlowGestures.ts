import { MutableRefObject, useCallback, useEffect, useRef, useState } from 'react';
import { FlowConnection, FlowId, FlowLayoutMode, FlowNodeGeometry, FlowPoint, FlowViewport } from './flow-types';
import { FlowRect, rectsIntersect } from './flow-geometry';
import { clamp, snap } from './flow-utils';

interface FlowPendingState {
    sourceId: FlowId;
    portId: string;
    point: FlowPoint;
    targetId: FlowId | null;
    valid: boolean | null;
}

export interface FlowGestureDeps {
    layout: FlowLayoutMode;
    readOnly: boolean;
    connectable: boolean;
    snapToGrid: boolean;
    gridSize: number;
    minZoom: number;
    maxZoom: number;
    zoomOnScroll: boolean;
    positions: Record<FlowId, FlowPoint>;
    geometries: Map<FlowId, FlowNodeGeometry>;
    selectedNodeIds: FlowId[];
    isLocked: (id: FlowId) => boolean;
    setSelection: (nodeIds: FlowId[], edgeIds: FlowId[]) => void;
    commitMove: (positions: Record<FlowId, FlowPoint>) => void;
    canConnect: (connection: FlowConnection) => boolean;
    connect: (connection: FlowConnection) => void;
    openPickerAt: (client: FlowPoint, world: FlowPoint, connectFrom: { nodeId: FlowId; port: string }) => void;
    nodeSize: (id: FlowId) => { width: number; height: number };
}

interface UseFlowGesturesArgs {
    canvasRef: MutableRefObject<HTMLDivElement | null>;
    viewportRef: MutableRefObject<FlowViewport>;
    setViewport: (updater: (current: FlowViewport) => FlowViewport) => void;
    depsRef: MutableRefObject<FlowGestureDeps | null>;
}

const dragThreshold = 4;
const autoPanEdge = 36;
const autoPanStep = 14;
const noDragSelector = 'button, input, textarea, select, a[href], [contenteditable="true"], [role="textbox"], [data-flow-port], [data-flow-nodrag]';

export function useFlowGestures({ canvasRef, viewportRef, setViewport, depsRef }: UseFlowGesturesArgs) {
    const getDeps = useCallback(() => depsRef.current as FlowGestureDeps, [depsRef]);
    const [dragPositions, setDragPositions] = useState<Record<FlowId, FlowPoint> | null>(null);
    const [pending, setPending] = useState<FlowPendingState | null>(null);
    const [selectionBox, setSelectionBox] = useState<FlowRect | null>(null);
    const [panning, setPanning] = useState(false);
    const cleanupRef = useRef<(() => void) | null>(null);
    const touchPointsRef = useRef<Map<number, FlowPoint>>(new Map());
    const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);

    const clientToWorld = useCallback(
        (point: FlowPoint): FlowPoint => {
            const rect = canvasRef.current?.getBoundingClientRect();
            const viewport = viewportRef.current;
            const localX = point.x - (rect?.left ?? 0);
            const localY = point.y - (rect?.top ?? 0);
            return { x: (localX - viewport.x) / viewport.zoom, y: (localY - viewport.y) / viewport.zoom };
        },
        [canvasRef, viewportRef],
    );

    const zoomAt = useCallback(
        (client: FlowPoint, nextZoom: number) => {
            const rect = canvasRef.current?.getBoundingClientRect();
            const { minZoom, maxZoom } = getDeps();
            setViewport((current) => {
                const zoom = clamp(nextZoom, minZoom, maxZoom);
                const localX = client.x - (rect?.left ?? 0);
                const localY = client.y - (rect?.top ?? 0);
                const worldX = (localX - current.x) / current.zoom;
                const worldY = (localY - current.y) / current.zoom;
                return { zoom, x: localX - worldX * zoom, y: localY - worldY * zoom };
            });
        },
        [canvasRef, getDeps, setViewport],
    );

    const autoPan = useCallback(
        (client: FlowPoint) => {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            let dx = 0;
            let dy = 0;
            if (client.x < rect.left + autoPanEdge) dx = autoPanStep;
            else if (client.x > rect.right - autoPanEdge) dx = -autoPanStep;
            if (client.y < rect.top + autoPanEdge) dy = autoPanStep;
            else if (client.y > rect.bottom - autoPanEdge) dy = -autoPanStep;
            if (dx || dy) setViewport((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
        },
        [canvasRef, setViewport],
    );

    const track = useCallback((onMove: (event: PointerEvent) => void, onUp: (event: PointerEvent, cancelled: boolean) => void) => {
        cleanupRef.current?.();
        const move = (event: PointerEvent) => onMove(event);
        const up = (event: PointerEvent) => {
            cleanup();
            onUp(event, event.type === 'pointercancel');
        };
        const key = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                cleanup();
                onUp(new PointerEvent('pointercancel'), true);
            }
        };
        const cleanup = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
            window.removeEventListener('keydown', key, true);
            cleanupRef.current = null;
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        window.addEventListener('keydown', key, true);
        cleanupRef.current = cleanup;
    }, []);

    useEffect(() => () => cleanupRef.current?.(), []);

    useEffect(() => {
        const release = (event: PointerEvent) => {
            if (event.pointerType === 'touch') touchPointsRef.current.delete(event.pointerId);
        };
        window.addEventListener('pointerup', release, true);
        window.addEventListener('pointercancel', release, true);
        return () => {
            window.removeEventListener('pointerup', release, true);
            window.removeEventListener('pointercancel', release, true);
        };
    }, []);

    const canvasPointerDown = useCallback(
        (event: React.PointerEvent) => {
            const target = event.target as HTMLElement;
            if (target.closest('[data-flow-node-id], [data-flow-edge-id], [data-flow-nodrag]')) return;
            if (event.pointerType === 'touch') {
                touchPointsRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
                if (touchPointsRef.current.size === 2) {
                    cleanupRef.current?.();
                    setPanning(false);
                    const [a, b] = [...touchPointsRef.current.values()];
                    pinchRef.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: viewportRef.current.zoom };
                    const pinchMove = (moveEvent: PointerEvent) => {
                        if (!touchPointsRef.current.has(moveEvent.pointerId) || !pinchRef.current) return;
                        touchPointsRef.current.set(moveEvent.pointerId, { x: moveEvent.clientX, y: moveEvent.clientY });
                        const [p1, p2] = [...touchPointsRef.current.values()];
                        if (!p1 || !p2) return;
                        const distance = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                        zoomAt({ x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, pinchRef.current.zoom * (distance / Math.max(pinchRef.current.distance, 1)));
                    };
                    track(pinchMove, () => {
                        pinchRef.current = null;
                        touchPointsRef.current.clear();
                    });
                    return;
                }
            }
            if (event.button !== 0 && event.button !== 1) return;
            const deps = getDeps();
            const start = { x: event.clientX, y: event.clientY };
            let moved = false;

            if (event.button === 0 && event.shiftKey) {
                event.preventDefault();
                const origin = clientToWorld(start);
                const additive = event.ctrlKey || event.metaKey;
                const baseSelection = additive ? deps.selectedNodeIds : [];
                track(
                    (moveEvent) => {
                        const point = clientToWorld({ x: moveEvent.clientX, y: moveEvent.clientY });
                        setSelectionBox({
                            x: Math.min(origin.x, point.x),
                            y: Math.min(origin.y, point.y),
                            width: Math.abs(point.x - origin.x),
                            height: Math.abs(point.y - origin.y),
                        });
                    },
                    (upEvent, cancelled) => {
                        setSelectionBox(null);
                        if (cancelled) return;
                        const point = clientToWorld({ x: upEvent.clientX, y: upEvent.clientY });
                        const box: FlowRect = {
                            x: Math.min(origin.x, point.x),
                            y: Math.min(origin.y, point.y),
                            width: Math.abs(point.x - origin.x),
                            height: Math.abs(point.y - origin.y),
                        };
                        const current = getDeps();
                        const hits = Object.entries(current.positions)
                            .filter(([id, position]) => rectsIntersect(box, { ...position, ...current.nodeSize(id) }))
                            .map(([id]) => id);
                        current.setSelection([...new Set([...baseSelection, ...hits])], []);
                    },
                );
                return;
            }

            const viewportStart = { x: viewportRef.current.x, y: viewportRef.current.y };
            track(
                (moveEvent) => {
                    const dx = moveEvent.clientX - start.x;
                    const dy = moveEvent.clientY - start.y;
                    if (!moved && Math.hypot(dx, dy) < dragThreshold) return;
                    if (!moved) setPanning(true);
                    moved = true;
                    setViewport((current) => ({ ...current, x: viewportStart.x + dx, y: viewportStart.y + dy }));
                },
                (_upEvent, cancelled) => {
                    setPanning(false);
                    if (!moved && !cancelled) getDeps().setSelection([], []);
                },
            );
        },
        [clientToWorld, getDeps, setViewport, track, viewportRef, zoomAt],
    );

    const nodePointerDown = useCallback(
        (event: React.PointerEvent, id: FlowId) => {
            if (event.button !== 0) return;
            const target = event.target as HTMLElement;
            event.stopPropagation();
            if (target.closest(noDragSelector)) return;
            const deps = getDeps();
            const toggle = event.shiftKey || event.metaKey || event.ctrlKey;
            let ids: FlowId[];
            if (toggle) {
                ids = deps.selectedNodeIds.includes(id) ? deps.selectedNodeIds.filter((nodeId) => nodeId !== id) : [...deps.selectedNodeIds, id];
                deps.setSelection(ids, []);
                return;
            }
            ids = deps.selectedNodeIds.includes(id) ? deps.selectedNodeIds : [id];
            if (!deps.selectedNodeIds.includes(id) || deps.selectedNodeIds.length !== ids.length) deps.setSelection(ids, []);
            if (deps.layout === 'pipeline' || deps.readOnly) return;

            const movable = ids.filter((nodeId) => !deps.isLocked(nodeId) && deps.positions[nodeId]);
            if (!movable.length) return;
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus({ preventScroll: true });
            const origins: Record<FlowId, FlowPoint> = {};
            movable.forEach((nodeId) => {
                origins[nodeId] = deps.positions[nodeId];
            });
            const start = { x: event.clientX, y: event.clientY };
            const viewportStart = { ...viewportRef.current };
            let moved = false;
            let latest: Record<FlowId, FlowPoint> = origins;

            track(
                (moveEvent) => {
                    const dxScreen = moveEvent.clientX - start.x;
                    const dyScreen = moveEvent.clientY - start.y;
                    if (!moved && Math.hypot(dxScreen, dyScreen) < dragThreshold) return;
                    moved = true;
                    autoPan({ x: moveEvent.clientX, y: moveEvent.clientY });
                    const viewport = viewportRef.current;
                    const dx = (dxScreen - (viewport.x - viewportStart.x)) / viewport.zoom;
                    const dy = (dyScreen - (viewport.y - viewportStart.y)) / viewport.zoom;
                    const { snapToGrid, gridSize } = getDeps();
                    const next: Record<FlowId, FlowPoint> = {};
                    Object.entries(origins).forEach(([nodeId, origin]) => {
                        const x = origin.x + dx;
                        const y = origin.y + dy;
                        next[nodeId] = snapToGrid ? { x: snap(x, gridSize), y: snap(y, gridSize) } : { x, y };
                    });
                    latest = next;
                    setDragPositions(next);
                },
                (_upEvent, cancelled) => {
                    setDragPositions(null);
                    if (moved && !cancelled) getDeps().commitMove(latest);
                },
            );
        },
        [autoPan, getDeps, track, viewportRef],
    );

    const portPointerDown = useCallback(
        (event: React.PointerEvent, id: FlowId, portId: string) => {
            event.stopPropagation();
            if (event.button !== 0) return;
            const deps = getDeps();
            if (deps.readOnly || !deps.connectable) return;
            event.preventDefault();
            const start = { x: event.clientX, y: event.clientY };
            let moved = false;
            let state: FlowPendingState | null = null;

            track(
                (moveEvent) => {
                    if (!moved && Math.hypot(moveEvent.clientX - start.x, moveEvent.clientY - start.y) < dragThreshold) return;
                    moved = true;
                    autoPan({ x: moveEvent.clientX, y: moveEvent.clientY });
                    const point = clientToWorld({ x: moveEvent.clientX, y: moveEvent.clientY });
                    const element = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY) as HTMLElement | null;
                    const targetId = (element?.closest('[data-flow-node-id]') as HTMLElement | null)?.dataset.flowNodeId ?? null;
                    const valid = targetId ? getDeps().canConnect({ source: id, sourcePort: portId, target: targetId }) : null;
                    state = { sourceId: id, portId, point, targetId, valid };
                    setPending(state);
                },
                (upEvent, cancelled) => {
                    setPending(null);
                    if (cancelled) return;
                    const current = getDeps();
                    if (!moved) {
                        current.openPickerAt(start, clientToWorld(start), { nodeId: id, port: portId });
                        return;
                    }
                    const finalState = state as FlowPendingState | null;
                    if (finalState?.targetId) {
                        if (finalState.valid) current.connect({ source: id, sourcePort: portId, target: finalState.targetId });
                        return;
                    }
                    const end = { x: upEvent.clientX, y: upEvent.clientY };
                    const rect = canvasRef.current?.getBoundingClientRect();
                    if (rect && end.x >= rect.left && end.x <= rect.right && end.y >= rect.top && end.y <= rect.bottom) {
                        current.openPickerAt(end, clientToWorld(end), { nodeId: id, port: portId });
                    }
                },
            );
        },
        [autoPan, canvasRef, clientToWorld, getDeps, track],
    );

    useEffect(() => {
        const element = canvasRef.current;
        if (!element) return;
        const onWheel = (event: WheelEvent) => {
            const target = event.target as HTMLElement;
            if (target.closest('.eui-flow-node-body textarea, [data-flow-scrollable]')) return;
            event.preventDefault();
            const deps = getDeps();
            if (event.ctrlKey || event.metaKey || deps.zoomOnScroll) {
                const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015));
                zoomAt({ x: event.clientX, y: event.clientY }, viewportRef.current.zoom * factor);
                return;
            }
            const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
            const dy = event.shiftKey && !event.deltaX ? 0 : event.deltaY;
            setViewport((current) => ({ ...current, x: current.x - dx, y: current.y - dy }));
        };
        element.addEventListener('wheel', onWheel, { passive: false });
        return () => element.removeEventListener('wheel', onWheel);
    }, [canvasRef, getDeps, setViewport, viewportRef, zoomAt]);

    return {
        dragPositions,
        pending,
        selectionBox,
        panning,
        canvasPointerDown,
        nodePointerDown,
        portPointerDown,
        clientToWorld,
        zoomAt,
    };
}
