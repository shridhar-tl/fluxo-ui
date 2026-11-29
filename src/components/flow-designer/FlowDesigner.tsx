import '../eui-base.scss';
import './FlowDesigner.scss';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

import classNames from 'classnames';

import { useStableId } from '../../hooks/useStableId';
import type { DragItem } from '../drag-drop';
import { getActiveDrag } from '../drag-drop/core/registry';
import { buildEdgePath, fitViewport, getBounds, getInputAnchor, getOutputAnchor, FlowRect } from './flow-geometry';
import { computeFlowLayout, FlowSize } from './flow-layout';
import {
    FlowChange,
    FlowConnection,
    FlowDesignerHandle,
    FlowDesignerProps,
    FlowEdge,
    FlowEdgeRoute,
    FlowId,
    FlowIssue,
    FlowMenuRequest,
    FlowNode,
    FlowNodeDataRecord,
    FlowNodeGeometry,
    FlowPaletteDragItem,
    FlowPickerRequest,
    FlowPoint,
    FlowSelection,
    FlowToolbarContext,
    FlowValue,
    FlowViewport,
} from './flow-types';
import {
    addConnection,
    appendNodeToPort,
    buildTypeMap,
    canAddType,
    canHealOnDetach,
    canConnect,
    clamp,
    cloneData,
    cloneSubgraph,
    createFlowId,
    createNode,
    detachNode,
    emptyFlowValue,
    getEdgesFromPort,
    getNodeLabel,
    getOutputPorts,
    getPortOf,
    groupIssuesByNode,
    hasInput,
    insertNodeOnEdge,
    isNodeDeletable,
    isNodeDuplicable,
    isPortFull,
    issuesKey,
    isReachable,
    pruneEdges,
    removeEdges,
    removeNodes,
    sameValue,
    snap,
    updateEdgeInValue,
    updateNodeInValue,
    validateFlow,
} from './flow-utils';
import FlowCanvas from './FlowCanvas';
import FlowDesignerContext, { FlowDesignerApi, FlowDesignerContextValue } from './FlowDesignerContext';
import FlowDragAwareness from './FlowDragAwareness';
import FlowInspector from './FlowInspector';
import FlowMenu from './FlowMenu';
import FlowMinimap, { FlowMinimapNode } from './FlowMinimap';
import FlowNodePicker from './FlowNodePicker';
import FlowPalette from './FlowPalette';
import { flowPaletteDragType } from './FlowPaletteItem';
import FlowToolbar from './FlowToolbar';
import { FlowGestureDeps, useFlowGestures } from './useFlowGestures';
import { useFlowHistory } from './useFlowHistory';
import { useFlowKeyboard } from './useFlowKeyboard';
import { useFlowMenuItems } from './useFlowMenuItems';

const defaultNodeWidth = 248;
const defaultNodeHeight = 72;
const compactBreakpoint = 768;
const coalesceWindow = 900;
const zoomStep = 1.2;
const emptySelection: FlowSelection = { nodeIds: [], edgeIds: [] };

type FlowOperations = Omit<
    FlowDesignerApi,
    'getValue' | 'getTypeMap' | 'getZoom' | 'reportGeometry' | 'nodePointerDown' | 'portPointerDown' | 'clientToWorld' | 'announce'
>;
type PickerState = { request: FlowPickerRequest; element: HTMLElement | null } | null;
type MenuState = { request: FlowMenuRequest; element: HTMLElement | null } | null;

function geometryEqual(a: FlowNodeGeometry | undefined, b: FlowNodeGeometry): boolean {
    if (!a) return false;
    if (a.width !== b.width || a.height !== b.height) return false;
    if (!!a.input !== !!b.input) return false;
    if (a.input && b.input && (a.input.x !== b.input.x || a.input.y !== b.input.y || a.input.side !== b.input.side)) return false;
    const aKeys = Object.keys(a.outputs);
    const bKeys = Object.keys(b.outputs);
    if (aKeys.length !== bKeys.length) return false;
    return bKeys.every((key) => {
        const pa = a.outputs[key];
        const pb = b.outputs[key];
        return !!pa && pa.x === pb.x && pa.y === pb.y && pa.side === pb.side;
    });
}

function collectDescendants(value: FlowValue, startId: FlowId, excluded: Set<FlowId>): Set<FlowId> {
    const result = new Set<FlowId>();
    const stack = [startId];
    while (stack.length) {
        const current = stack.pop() as FlowId;
        if (result.has(current) || excluded.has(current)) continue;
        result.add(current);
        value.edges.forEach((edge) => {
            if (edge.source === current) stack.push(edge.target);
        });
    }
    return result;
}

const FlowDesigner = forwardRef<FlowDesignerHandle, FlowDesignerProps>(function FlowDesigner(props, ref) {
    const {
        nodeTypes,
        value: controlledValue,
        defaultValue,
        layout = 'free',
        direction = 'vertical',
        edgeType: edgeTypeProp,
        background = 'dots',
        gridSize = 20,
        snapToGrid = false,
        height = 600,
        className,
        style,
        ariaLabel = 'Flow designer',
        readOnly = false,
        connectable = true,
        allowSelfLoops = false,
        allowCycles = true,
        showPalette = true,
        showInspector = true,
        showToolbar = true,
        showMinimap = true,
        showEdgeAddButtons = true,
        paletteTitle = 'Steps',
        paletteWidth = 252,
        inspectorWidth = 320,
        minZoom = 0.2,
        maxZoom = 2,
        defaultViewport,
        fitViewOnInit = true,
        zoomOnScroll = false,
        nodeWidth = defaultNodeWidth,
        nodeSpacing = 48,
        rankSpacing = 72,
        validation = 'manual',
        highlightPath,
        emptyMessage,
        isValidConnection,
        validate,
        renderNodeContent,
        renderInspector,
        renderEdgeLabel,
        toolbarStart,
        toolbarEnd,
    } = props;

    const edgeType = edgeTypeProp ?? (layout === 'pipeline' ? 'smoothstep' : 'bezier');
    const vertical = direction === 'vertical';
    const containerId = useStableId('eui-flow');

    const propsRef = useRef(props);
    propsRef.current = props;

    const typeMap = useMemo(() => buildTypeMap(nodeTypes), [nodeTypes]);
    const typeMapRef = useRef(typeMap);
    typeMapRef.current = typeMap;

    const isControlled = controlledValue !== undefined;
    const [internalValue, setInternalValue] = useState<FlowValue>(() => pruneEdges(defaultValue ?? emptyFlowValue, buildTypeMap(nodeTypes)));
    const value = isControlled ? (controlledValue as FlowValue) : internalValue;
    const valueRef = useRef(value);
    valueRef.current = value;

    const history = useFlowHistory();
    const historyMarkRef = useRef<{ key: string; time: number } | null>(null);

    const createId = useCallback((kind: 'node' | 'edge') => propsRef.current.createId?.(kind) ?? createFlowId(kind), []);
    const createItemId = useCallback(() => createFlowId('node').replace('node-', 'item-'), []);

    const [announcement, setAnnouncement] = useState('');
    const announce = useCallback((message: string) => {
        setAnnouncement((previous) => (previous === message ? `${message}\u00a0` : message));
    }, []);

    const commit = useCallback(
        (next: FlowValue, change: FlowChange, options: { history?: boolean; coalesceKey?: string } = {}) => {
            const current = valueRef.current;
            const pruned = pruneEdges(next, typeMapRef.current);
            if (sameValue(pruned, current)) return;
            if (options.history !== false) {
                const now = Date.now();
                const mark = historyMarkRef.current;
                const coalesce = !!options.coalesceKey && mark?.key === options.coalesceKey && now - mark.time < coalesceWindow;
                if (!coalesce) history.push(current);
                historyMarkRef.current = options.coalesceKey ? { key: options.coalesceKey, time: now } : null;
            }
            valueRef.current = pruned;
            if (propsRef.current.value === undefined) setInternalValue(pruned);
            propsRef.current.onChange?.(pruned, change);
            if (pruned.edges.length !== next.edges.length) {
                const kept = new Set(pruned.edges.map((edge) => edge.id));
                const dropped = next.edges.filter((edge) => !kept.has(edge.id));
                if (dropped.length) propsRef.current.onEdgesDelete?.(dropped);
            }
        },
        [history],
    );

    const [selectionState, setSelectionState] = useState<FlowSelection>(emptySelection);
    const selection = useMemo<FlowSelection>(() => {
        const nodeIds = selectionState.nodeIds.filter((id) => value.nodes.some((node) => node.id === id));
        const edgeIds = selectionState.edgeIds.filter((id) => value.edges.some((edge) => edge.id === id));
        if (nodeIds.length === selectionState.nodeIds.length && edgeIds.length === selectionState.edgeIds.length) return selectionState;
        return { nodeIds, edgeIds };
    }, [selectionState, value]);
    const selectionRef = useRef(selection);
    selectionRef.current = selection;
    const selectedNodes = useMemo(() => new Set(selection.nodeIds), [selection.nodeIds]);
    const selectedEdges = useMemo(() => new Set(selection.edgeIds), [selection.edgeIds]);

    const setSelection = useCallback((nodeIds: FlowId[], edgeIds: FlowId[]) => {
        setSelectionState((previous) => {
            if (
                previous.nodeIds.length === nodeIds.length &&
                previous.edgeIds.length === edgeIds.length &&
                previous.nodeIds.every((id, index) => id === nodeIds[index]) &&
                previous.edgeIds.every((id, index) => id === edgeIds[index])
            ) {
                return previous;
            }
            return { nodeIds, edgeIds };
        });
    }, []);

    const selectionKey = `${selection.nodeIds.join(',')}|${selection.edgeIds.join(',')}`;
    const selectionKeyRef = useRef(selectionKey);
    useEffect(() => {
        if (selectionKeyRef.current === selectionKey) return;
        selectionKeyRef.current = selectionKey;
        propsRef.current.onSelectionChange?.(selectionRef.current);
    }, [selectionKey]);

    const [geometries, setGeometries] = useState<Map<FlowId, FlowNodeGeometry>>(() => new Map());
    const geometryQueueRef = useRef<Map<FlowId, FlowNodeGeometry | null>>(new Map());
    const geometryScheduledRef = useRef(false);

    const reportGeometry = useCallback((id: FlowId, geometry: FlowNodeGeometry | null) => {
        geometryQueueRef.current.set(id, geometry);
        if (geometryScheduledRef.current) return;
        geometryScheduledRef.current = true;
        queueMicrotask(() => {
            geometryScheduledRef.current = false;
            const queue = geometryQueueRef.current;
            geometryQueueRef.current = new Map();
            setGeometries((previous) => {
                let changed = false;
                const next = new Map(previous);
                queue.forEach((entry, nodeId) => {
                    if (entry === null) {
                        if (next.delete(nodeId)) changed = true;
                    } else if (!geometryEqual(previous.get(nodeId), entry)) {
                        next.set(nodeId, entry);
                        changed = true;
                    }
                });
                return changed ? next : previous;
            });
        });
    }, []);

    const sizes = useMemo(() => {
        const map = new Map<FlowId, FlowSize>();
        geometries.forEach((geometry, id) => map.set(id, { width: geometry.width, height: geometry.height }));
        return map;
    }, [geometries]);

    const layoutOptions = useMemo(
        () => ({ direction, nodeWidth, nodeHeight: defaultNodeHeight, nodeSpacing, rankSpacing }),
        [direction, nodeWidth, nodeSpacing, rankSpacing],
    );

    const layoutResult = useMemo(() => {
        if (layout === 'pipeline') {
            return computeFlowLayout(value, typeMap, sizes, { ...layoutOptions, showSlots: !readOnly && showEdgeAddButtons });
        }
        if (value.nodes.some((node) => !node.position)) {
            return computeFlowLayout(value, typeMap, sizes, { ...layoutOptions, showSlots: false });
        }
        return null;
    }, [layout, value, typeMap, sizes, layoutOptions, readOnly, showEdgeAddButtons]);

    const basePositions = useMemo(() => {
        const result: Record<FlowId, FlowPoint> = {};
        value.nodes.forEach((node) => {
            result[node.id] =
                layout === 'pipeline'
                    ? layoutResult?.positions[node.id] ?? { x: 0, y: 0 }
                    : node.position ?? layoutResult?.positions[node.id] ?? { x: 0, y: 0 };
        });
        return result;
    }, [value.nodes, layout, layoutResult]);

    const slots = useMemo(() => (layout === 'pipeline' ? layoutResult?.slots ?? [] : []), [layout, layoutResult]);

    const [viewport, setViewportState] = useState<FlowViewport>(() => defaultViewport ?? { x: 40, y: 40, zoom: 1 });
    const viewportRef = useRef(viewport);
    viewportRef.current = viewport;

    const setViewport = useCallback(
        (updater: (current: FlowViewport) => FlowViewport) => {
            setViewportState((current) => {
                const next = updater(current);
                const zoom = clamp(next.zoom, propsRef.current.minZoom ?? 0.2, propsRef.current.maxZoom ?? 2);
                if (next.x === current.x && next.y === current.y && zoom === current.zoom) return current;
                return { x: next.x, y: next.y, zoom };
            });
        },
        [],
    );

    useEffect(() => {
        propsRef.current.onViewportChange?.(viewport);
    }, [viewport]);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLDivElement | null>(null);
    const gestureDepsRef = useRef<FlowGestureDeps | null>(null);
    const gestures = useFlowGestures({ canvasRef, viewportRef, setViewport, depsRef: gestureDepsRef });
    const { zoomAt, clientToWorld } = gestures;
    const anchorRef = useRef<HTMLDivElement | null>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
    const [rootWidth, setRootWidth] = useState(0);
    const compact = rootWidth > 0 && rootWidth < compactBreakpoint;

    useEffect(() => {
        const canvas = canvasRef.current;
        const root = rootRef.current;
        if (!canvas || !root || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => {
            setCanvasSize({ width: canvas.clientWidth, height: canvas.clientHeight });
            setRootWidth(root.clientWidth);
        });
        observer.observe(canvas);
        observer.observe(root);
        setCanvasSize({ width: canvas.clientWidth, height: canvas.clientHeight });
        setRootWidth(root.clientWidth);
        return () => observer.disconnect();
    }, []);

    const [paletteOpen, setPaletteOpen] = useState(true);
    const [inspectorOpen, setInspectorOpen] = useState(true);
    const [minimapOpen, setMinimapOpen] = useState(true);
    useEffect(() => {
        setPaletteOpen(!compact);
        setInspectorOpen(!compact);
        setMinimapOpen(!compact);
    }, [compact]);

    const [hoveredEdge, setHoveredEdge] = useState<FlowId | null>(null);
    const [picker, setPicker] = useState<PickerState>(null);
    const [menu, setMenu] = useState<MenuState>(null);
    const [anchorPoint, setAnchorPoint] = useState<FlowPoint | null>(null);
    const clipboardRef = useRef<{ nodes: FlowNode[]; edges: FlowEdge[] } | null>(null);
    const [hasClipboard, setHasClipboard] = useState(false);
    const pasteCountRef = useRef(0);
    const revealRef = useRef<FlowId | null>(null);

    const [validationRequested, setValidationRequested] = useState(false);
    const issues = useMemo<FlowIssue[] | null>(() => {
        if (validation === 'off') return null;
        if (validation === 'manual' && !validationRequested) return null;
        return validateFlow(value, typeMap, validate);
    }, [validation, validationRequested, value, typeMap, validate]);
    const issuesByNode = useMemo(() => groupIssuesByNode(issues ?? []), [issues]);

    const reportedIssuesRef = useRef<string | null>(null);
    useEffect(() => {
        if (!issues) {
            reportedIssuesRef.current = null;
            return;
        }
        const key = issuesKey(issues);
        if (reportedIssuesRef.current === key) return;
        reportedIssuesRef.current = key;
        propsRef.current.onValidate?.(issues);
    }, [issues]);

    const nodeSize = useCallback(
        (id: FlowId) => {
            const geometry = geometries.get(id);
            if (geometry) return { width: geometry.width, height: geometry.height };
            const node = valueRef.current.nodes.find((n) => n.id === id);
            return { width: typeMapRef.current.get(node?.type ?? '')?.width ?? nodeWidth, height: defaultNodeHeight };
        },
        [geometries, nodeWidth],
    );

    const connectOptions = useMemo(() => ({ allowSelfLoops, allowCycles, isValidConnection }), [allowSelfLoops, allowCycles, isValidConnection]);

    const connect = useCallback(
        (connection: FlowConnection) => {
            const result = addConnection(valueRef.current, connection, typeMapRef.current, createId, connectOptions);
            if (!result) {
                announce('That connection is not allowed');
                return null;
            }
            commit(result.value, { type: 'edge-add', edgeIds: [result.edge.id] });
            if (result.removed.length) propsRef.current.onEdgesDelete?.(result.removed);
            propsRef.current.onConnect?.(result.edge);
            const nodes = valueRef.current.nodes;
            announce(
                `Connected ${getNodeLabel(nodes.find((n) => n.id === connection.source), typeMapRef.current)} to ${getNodeLabel(
                    nodes.find((n) => n.id === connection.target),
                    typeMapRef.current,
                )}`,
            );
            return result.edge;
        },
        [announce, commit, connectOptions, createId],
    );

    const viewportCenterWorld = useCallback((): FlowPoint => {
        const current = viewportRef.current;
        const width = canvasRef.current?.clientWidth ?? 600;
        const heightPx = canvasRef.current?.clientHeight ?? 400;
        return { x: (width / 2 - current.x) / current.zoom, y: (heightPx / 2 - current.y) / current.zoom };
    }, []);

    const placeNear = useCallback(
        (point: FlowPoint, width: number): FlowPoint => {
            const nodes = valueRef.current.nodes;
            let candidate = { x: point.x - width / 2, y: point.y - defaultNodeHeight / 2 };
            if (snapToGrid) candidate = { x: snap(candidate.x, gridSize), y: snap(candidate.y, gridSize) };
            let guard = 0;
            while (guard < 20 && nodes.some((node) => node.position && Math.abs(node.position.x - candidate.x) < 12 && Math.abs(node.position.y - candidate.y) < 12)) {
                candidate = { x: candidate.x + 28, y: candidate.y + 28 };
                guard += 1;
            }
            return candidate;
        },
        [gridSize, snapToGrid],
    );

    const positionAfter = useCallback(
        (sourceId: FlowId, portId: string | undefined, width: number): FlowPoint => {
            const sourcePosition = basePositions[sourceId] ?? { x: 0, y: 0 };
            const geometry = geometries.get(sourceId);
            const size = nodeSize(sourceId);
            const anchor = portId ? getOutputAnchor(sourcePosition, geometry, portId) : null;
            if (vertical) {
                const anchorX = anchor?.side === 'bottom' ? anchor.point.x : sourcePosition.x + size.width / 2;
                const siblings = getEdgesFromPort(valueRef.current, sourceId, portId ?? '').length;
                return placeNear({ x: anchorX + (anchor?.side === 'right' ? size.width / 2 + 40 : 0), y: sourcePosition.y + size.height + rankSpacing + defaultNodeHeight / 2 + siblings * 24 }, width);
            }
            const anchorY = anchor ? anchor.point.y : sourcePosition.y + size.height / 2;
            return placeNear({ x: sourcePosition.x + size.width + rankSpacing + width / 2, y: anchorY }, width);
        },
        [basePositions, geometries, nodeSize, placeNear, rankSpacing, vertical],
    );

    const finalizeAdd = useCallback(
        (node: FlowNode, next: FlowValue, change: FlowChange) => {
            commit(next, change);
            propsRef.current.onNodeAdd?.(node);
            setSelection([node.id], []);
            revealRef.current = node.id;
            announce(`${getNodeLabel(node, typeMapRef.current)} added`);
        },
        [announce, commit, setSelection],
    );

    const insertOnEdge = useCallback(
        (edgeId: FlowId, type: string, options: { data?: FlowNodeDataRecord; label?: string } = {}): FlowNode | null => {
            const definition = typeMapRef.current.get(type);
            const current = valueRef.current;
            const edge = current.edges.find((e) => e.id === edgeId);
            if (!definition || !edge) return null;
            if (!canAddType(current, definition)) {
                announce(`${definition.label} has reached its limit`);
                return null;
            }
            let base = current;
            let position: FlowPoint | undefined;
            const targetPosition = basePositions[edge.target];
            if (layout === 'free' && targetPosition) {
                position = targetPosition;
                const shift = vertical ? { x: 0, y: nodeSize(edge.target).height + rankSpacing } : { x: nodeSize(edge.target).width + rankSpacing, y: 0 };
                const moving = collectDescendants(current, edge.target, new Set([edge.source]));
                base = {
                    nodes: current.nodes.map((n) =>
                        moving.has(n.id) && n.position ? { ...n, position: { x: n.position.x + shift.x, y: n.position.y + shift.y } } : n,
                    ),
                    edges: current.edges,
                };
            }
            const node = createNode(definition, createId('node'), { position, data: options.data, label: options.label });
            finalizeAdd(node, insertNodeOnEdge(base, edgeId, node, typeMapRef.current, createId), { type: 'node-insert', nodeIds: [node.id], edgeIds: [edgeId] });
            return node;
        },
        [announce, basePositions, createId, finalizeAdd, layout, nodeSize, rankSpacing, vertical],
    );

    const addNode = useCallback(
        (
            type: string,
            options: { position?: FlowPoint; data?: FlowNodeDataRecord; label?: string; connectFrom?: { nodeId: FlowId; port?: string } } = {},
        ): FlowNode | null => {
            const definition = typeMapRef.current.get(type);
            const current = valueRef.current;
            if (!definition || !canAddType(current, definition)) {
                announce(definition ? `${definition.label} has reached its limit` : 'Unknown step type');
                return null;
            }
            const width = definition.width ?? nodeWidth;
            const from = options.connectFrom;
            const source = from ? current.nodes.find((n) => n.id === from.nodeId) : undefined;
            const portId = from && source ? from.port ?? getOutputPorts(typeMapRef.current.get(source.type), source)[0]?.id : undefined;
            const position = options.position
                ? placeNear({ x: options.position.x + width / 2, y: options.position.y + defaultNodeHeight / 2 }, width)
                : source
                  ? positionAfter(source.id, portId, width)
                  : placeNear(viewportCenterWorld(), width);
            if (source && portId && hasInput(definition) && isPortFull(current, source.id, portId, typeMapRef.current)) {
                const occupied = getEdgesFromPort(current, source.id, portId)[0];
                return insertOnEdge(occupied.id, type, { data: options.data, label: options.label });
            }
            const node = createNode(definition, createId('node'), { position, data: options.data, label: options.label });
            const next = source && portId ? appendNodeToPort(current, source.id, portId, node, typeMapRef.current, createId) : { nodes: [...current.nodes, node], edges: current.edges };
            finalizeAdd(node, next, { type: 'node-add', nodeIds: [node.id] });
            return node;
        },
        [announce, createId, finalizeAdd, insertOnEdge, nodeWidth, placeNear, positionAfter, viewportCenterWorld],
    );

    const findChainEnd = useCallback((): { nodeId: FlowId; portId: string } | null => {
        const current = valueRef.current;
        const map = typeMapRef.current;
        const roots = current.nodes.filter((node) => !current.edges.some((edge) => edge.target === node.id && edge.source !== node.id));
        let cursor = roots.find((node) => !hasInput(map.get(node.type))) ?? roots[0] ?? current.nodes[0];
        const visited = new Set<FlowId>();
        while (cursor && !visited.has(cursor.id)) {
            visited.add(cursor.id);
            const ports = getOutputPorts(map.get(cursor.type), cursor);
            if (!ports.length) return null;
            const edge = getEdgesFromPort(current, cursor.id, ports[0].id)[0];
            if (!edge) return { nodeId: cursor.id, portId: ports[0].id };
            cursor = current.nodes.find((node) => node.id === edge.target) as FlowNode;
        }
        return null;
    }, []);

    const addFromPalette = useCallback(
        (type: string, world?: FlowPoint, options: { data?: FlowNodeDataRecord; label?: string } = {}): FlowNode | null => {
            const definition = typeMapRef.current.get(type);
            if (!definition) return null;
            if (layout === 'free') {
                return addNode(type, { ...options, position: world ? { x: world.x - (definition.width ?? nodeWidth) / 2, y: world.y - 20 } : undefined });
            }
            const current = valueRef.current;
            const selectedId = selectionRef.current.nodeIds.length === 1 ? selectionRef.current.nodeIds[0] : undefined;
            const selected = selectedId ? current.nodes.find((node) => node.id === selectedId) : undefined;
            if (selected && hasInput(definition)) {
                const port = getOutputPorts(typeMapRef.current.get(selected.type), selected)[0];
                if (port) return addNode(type, { ...options, connectFrom: { nodeId: selected.id, port: port.id } });
            }
            const end = hasInput(definition) ? findChainEnd() : null;
            if (end) return addNode(type, { ...options, connectFrom: { nodeId: end.nodeId, port: end.portId } });
            return addNode(type, options);
        },
        [addNode, findChainEnd, layout, nodeWidth],
    );

    const deleteItems = useCallback(
        (nodeIds: FlowId[], edgeIds: FlowId[]) => {
            const current = valueRef.current;
            const edgeSet = new Set(edgeIds);
            const deletable = current.nodes.filter((node) => nodeIds.includes(node.id) && isNodeDeletable(node, typeMapRef.current));
            let next = edgeSet.size ? removeEdges(current, edgeIds) : current;
            if (layout === 'pipeline') {
                deletable.forEach((node) => {
                    next = detachNode(next, node.id, typeMapRef.current, createId);
                });
            }
            if (deletable.length) next = removeNodes(next, deletable.map((node) => node.id));
            const removedEdges = current.edges.filter((edge) => !next.edges.some((e) => e.id === edge.id));
            if (!deletable.length && !removedEdges.length) return;
            const change: FlowChange = deletable.length
                ? { type: 'node-delete', nodeIds: deletable.map((node) => node.id), edgeIds: removedEdges.map((edge) => edge.id) }
                : { type: 'edge-delete', edgeIds: removedEdges.map((edge) => edge.id) };
            commit(next, change);
            if (deletable.length) propsRef.current.onNodesDelete?.(deletable);
            if (removedEdges.length) propsRef.current.onEdgesDelete?.(removedEdges);
            const parts: string[] = [];
            if (deletable.length) parts.push(deletable.length === 1 ? getNodeLabel(deletable[0], typeMapRef.current) : `${deletable.length} steps`);
            const explicitEdges = removedEdges.filter((edge) => edgeSet.has(edge.id)).length;
            if (explicitEdges) parts.push(explicitEdges === 1 ? 'connection' : `${explicitEdges} connections`);
            if (parts.length) announce(`${parts.join(' and ')} deleted`);
        },
        [announce, commit, createId, layout],
    );

    const deleteNodes = useCallback((ids: FlowId[]) => deleteItems(ids, []), [deleteItems]);
    const deleteEdges = useCallback((ids: FlowId[]) => deleteItems([], ids), [deleteItems]);

    const deleteSelection = useCallback(() => {
        const { nodeIds, edgeIds } = selectionRef.current;
        deleteItems(nodeIds, edgeIds);
    }, [deleteItems]);

    const insertClones = useCallback(
        (clones: { nodes: FlowNode[]; edges: FlowEdge[] }, change: FlowChange) => {
            if (!clones.nodes.length) {
                announce('Those steps cannot be copied');
                return;
            }
            const current = valueRef.current;
            commit({ nodes: [...current.nodes, ...clones.nodes], edges: [...current.edges, ...clones.edges] }, { ...change, nodeIds: clones.nodes.map((n) => n.id) });
            clones.nodes.forEach((node) => propsRef.current.onNodeAdd?.(node));
            setSelection(clones.nodes.map((node) => node.id), []);
            announce(`${clones.nodes.length} step${clones.nodes.length === 1 ? '' : 's'} added`);
        },
        [announce, commit, setSelection],
    );

    const duplicateNodes = useCallback(
        (ids: FlowId[]) => {
            const current = valueRef.current;
            const allowed = ids.filter((id) => {
                const node = current.nodes.find((n) => n.id === id);
                return node && isNodeDuplicable(node, typeMapRef.current, current);
            });
            if (!allowed.length) {
                announce('Those steps cannot be duplicated');
                return;
            }
            if (layout === 'pipeline' && allowed.length === 1) {
                const original = current.nodes.find((node) => node.id === allowed[0]) as FlowNode;
                const copy: FlowNode = { ...original, id: createId('node'), locked: false, data: cloneData(original.data) };
                const port = getOutputPorts(typeMapRef.current.get(original.type), original)[0];
                const edge = port ? getEdgesFromPort(current, original.id, port.id)[0] : undefined;
                const next = edge
                    ? insertNodeOnEdge(current, edge.id, copy, typeMapRef.current, createId)
                    : port
                      ? appendNodeToPort(current, original.id, port.id, copy, typeMapRef.current, createId)
                      : { nodes: [...current.nodes, copy], edges: current.edges };
                finalizeAdd(copy, next, { type: 'node-duplicate', nodeIds: [copy.id] });
                return;
            }
            insertClones(cloneSubgraph(current, allowed, createId, { x: 40, y: 40 }, typeMapRef.current), { type: 'node-duplicate' });
        },
        [announce, createId, finalizeAdd, insertClones, layout],
    );

    const copySelection = useCallback(() => {
        const current = valueRef.current;
        const ids = new Set(selectionRef.current.nodeIds);
        if (!ids.size) return;
        clipboardRef.current = {
            nodes: cloneData(current.nodes.filter((node) => ids.has(node.id)).map((node) => ({ ...node, position: node.position ?? basePositions[node.id] }))),
            edges: cloneData(current.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target))),
        };
        pasteCountRef.current = 0;
        setHasClipboard(true);
        announce(`${ids.size} step${ids.size === 1 ? '' : 's'} copied`);
    }, [announce, basePositions]);

    const paste = useCallback(() => {
        const clipboard = clipboardRef.current;
        if (!clipboard) return;
        pasteCountRef.current += 1;
        const offset = 40 * pasteCountRef.current;
        const current = valueRef.current;
        const clones = cloneSubgraph(
            clipboard,
            clipboard.nodes.map((node) => node.id),
            createId,
            { x: offset, y: offset },
            typeMapRef.current,
            current,
        );
        insertClones(clones, { type: 'paste' });
    }, [createId, insertClones]);

    const updateNode = useCallback(
        (id: FlowId, patch: Partial<FlowNode>) => {
            commit(updateNodeInValue(valueRef.current, id, patch), { type: 'node-update', nodeIds: [id] }, { coalesceKey: `node:${id}:${Object.keys(patch).join(',')}` });
        },
        [commit],
    );

    const updateNodeData = useCallback(
        (id: FlowId, patch: FlowNodeDataRecord) => {
            const node = valueRef.current.nodes.find((n) => n.id === id);
            if (!node) return;
            commit(
                updateNodeInValue(valueRef.current, id, { data: { ...(node.data ?? {}), ...patch } }),
                { type: 'node-update', nodeIds: [id] },
                { coalesceKey: `data:${id}:${Object.keys(patch).join(',')}` },
            );
        },
        [commit],
    );

    const updateEdge = useCallback(
        (id: FlowId, patch: Partial<FlowEdge>) => {
            commit(updateEdgeInValue(valueRef.current, id, patch), { type: 'edge-update', edgeIds: [id] }, { coalesceKey: `edge:${id}:${Object.keys(patch).join(',')}` });
        },
        [commit],
    );

    const connectPort = useCallback(
        (nodeId: FlowId, portId: string, targetId: FlowId | null) => {
            const current = valueRef.current;
            const existing = getEdgesFromPort(current, nodeId, portId);
            if (!targetId) {
                if (existing.length) deleteEdges(existing.map((edge) => edge.id));
                return;
            }
            if (existing.some((edge) => edge.target === targetId)) return;
            const stripped = removeEdges(current, existing.map((edge) => edge.id));
            const result = addConnection(stripped, { source: nodeId, sourcePort: portId, target: targetId }, typeMapRef.current, createId, connectOptions);
            if (!result) {
                announce('That connection is not allowed');
                return;
            }
            commit(result.value, { type: 'edge-add', edgeIds: [result.edge.id] });
            if (existing.length) propsRef.current.onEdgesDelete?.(existing);
            propsRef.current.onConnect?.(result.edge);
        },
        [announce, commit, connectOptions, createId, deleteEdges],
    );

    const canRelocateToEdge = useCallback((nodeId: FlowId, edgeId: FlowId) => {
        const current = valueRef.current;
        const edge = current.edges.find((e) => e.id === edgeId);
        const node = current.nodes.find((n) => n.id === nodeId);
        if (!edge || !node || node.locked) return false;
        if (edge.source === nodeId || edge.target === nodeId) return false;
        if (!hasInput(typeMapRef.current.get(node.type))) return false;
        if (!canHealOnDetach(current, nodeId, typeMapRef.current) && isReachable(current, nodeId, edge.source)) return false;
        return true;
    }, []);

    const canRelocateToPort = useCallback((nodeId: FlowId, sourceId: FlowId, portId: string) => {
        const current = valueRef.current;
        const node = current.nodes.find((n) => n.id === nodeId);
        if (!node || node.locked || nodeId === sourceId) return false;
        if (!hasInput(typeMapRef.current.get(node.type))) return false;
        if (current.edges.some((edge) => edge.source === sourceId && getPortOf(edge) === portId && edge.target === nodeId)) return false;
        if (!canHealOnDetach(current, nodeId, typeMapRef.current) && isReachable(current, nodeId, sourceId)) return false;
        return true;
    }, []);

    const relocateToEdge = useCallback(
        (nodeId: FlowId, edgeId: FlowId) => {
            if (!canRelocateToEdge(nodeId, edgeId)) return;
            const detached = detachNode(valueRef.current, nodeId, typeMapRef.current, createId);
            const node = detached.nodes.find((n) => n.id === nodeId) as FlowNode;
            commit(insertNodeOnEdge(detached, edgeId, node, typeMapRef.current, createId), { type: 'node-relocate', nodeIds: [nodeId] });
            setSelection([nodeId], []);
            announce(`${getNodeLabel(node, typeMapRef.current)} moved`);
        },
        [announce, canRelocateToEdge, commit, createId, setSelection],
    );

    const relocateToPort = useCallback(
        (nodeId: FlowId, sourceId: FlowId, portId: string) => {
            if (!canRelocateToPort(nodeId, sourceId, portId)) return;
            const detached = detachNode(valueRef.current, nodeId, typeMapRef.current, createId);
            const node = detached.nodes.find((n) => n.id === nodeId) as FlowNode;
            commit(appendNodeToPort(detached, sourceId, portId, node, typeMapRef.current, createId), { type: 'node-relocate', nodeIds: [nodeId] });
            setSelection([nodeId], []);
            announce(`${getNodeLabel(node, typeMapRef.current)} moved`);
        },
        [announce, canRelocateToPort, commit, createId, setSelection],
    );

    const commitMove = useCallback(
        (moved: Record<FlowId, FlowPoint>) => {
            const current = valueRef.current;
            commit(
                { nodes: current.nodes.map((node) => (moved[node.id] ? { ...node, position: moved[node.id] } : node)), edges: current.edges },
                { type: 'node-move', nodeIds: Object.keys(moved) },
            );
        },
        [commit],
    );

    const nudgeSelection = useCallback(
        (dx: number, dy: number) => {
            const current = valueRef.current;
            const ids = new Set(selectionRef.current.nodeIds);
            commit(
                {
                    nodes: current.nodes.map((node) => {
                        if (!ids.has(node.id) || node.locked) return node;
                        const position = node.position ?? basePositions[node.id] ?? { x: 0, y: 0 };
                        return { ...node, position: { x: position.x + dx, y: position.y + dy } };
                    }),
                    edges: current.edges,
                },
                { type: 'node-move', nodeIds: [...ids] },
                { coalesceKey: `nudge:${[...ids].join(',')}` },
            );
        },
        [basePositions, commit],
    );

    const tidyUp = useCallback(() => {
        const current = valueRef.current;
        const result = computeFlowLayout(current, typeMapRef.current, sizes, { ...layoutOptions, showSlots: false });
        commit(
            { nodes: current.nodes.map((node) => ({ ...node, position: result.positions[node.id] ?? node.position })), edges: current.edges },
            { type: 'layout', nodeIds: current.nodes.map((node) => node.id) },
        );
        fitPendingRef.current = true;
        announce('Layout tidied');
    }, [announce, commit, layoutOptions, sizes]);

    const toggleCollapse = useCallback(
        (id: FlowId) => {
            const node = valueRef.current.nodes.find((n) => n.id === id);
            if (node) commit(updateNodeInValue(valueRef.current, id, { collapsed: !node.collapsed }), { type: 'node-update', nodeIds: [id] });
        },
        [commit],
    );

    const disconnectNode = useCallback(
        (id: FlowId) => {
            const ids = valueRef.current.edges.filter((edge) => edge.source === id || edge.target === id).map((edge) => edge.id);
            if (ids.length) deleteEdges(ids);
        },
        [deleteEdges],
    );

    const fitPendingRef = useRef(false);
    const fittedRef = useRef(false);

    const contentRects = useCallback((): FlowRect[] => {
        const rects: FlowRect[] = valueRef.current.nodes.map((node) => {
            const position = basePositions[node.id] ?? { x: 0, y: 0 };
            return { ...position, ...nodeSize(node.id) };
        });
        slots.forEach((slot) => rects.push({ x: slot.x - 20, y: slot.y - 20, width: 40, height: 40 }));
        return rects;
    }, [basePositions, nodeSize, slots]);

    const fitView = useCallback(() => {
        const width = canvasRef.current?.clientWidth ?? 0;
        const heightPx = canvasRef.current?.clientHeight ?? 0;
        const target = fitViewport(getBounds(contentRects()), width, heightPx, minZoom, maxZoom);
        setViewport(() => target);
    }, [contentRects, maxZoom, minZoom, setViewport]);

    const centerOn = useCallback(
        (id: FlowId) => {
            const position = basePositions[id];
            if (!position) return;
            const size = nodeSize(id);
            const width = canvasRef.current?.clientWidth ?? 0;
            const heightPx = canvasRef.current?.clientHeight ?? 0;
            setViewport((current) => ({
                zoom: current.zoom,
                x: width / 2 - (position.x + size.width / 2) * current.zoom,
                y: heightPx / 2 - (position.y + size.height / 2) * current.zoom,
            }));
        },
        [basePositions, nodeSize, setViewport],
    );

    const focusNode = useCallback(
        (id: FlowId) => {
            setSelection([id], []);
            centerOn(id);
            requestAnimationFrame(() => {
                const element = canvasRef.current?.querySelector(`[data-flow-node-id="${CSS.escape(id)}"]`) as HTMLElement | null;
                element?.focus({ preventScroll: true });
            });
        },
        [centerOn, setSelection],
    );

    const allMeasured = value.nodes.every((node) => geometries.has(node.id));

    useEffect(() => {
        if (canvasSize.width === 0 || !allMeasured) return;
        if (!fittedRef.current) {
            const hasContent = valueRef.current.nodes.length > 0;
            if (hasContent) fittedRef.current = true;
            if (fitViewOnInit && !defaultViewport) {
                if (hasContent) fitView();
                else setViewport(() => ({ x: canvasSize.width / 2 - nodeWidth / 2, y: Math.min(80, canvasSize.height / 4), zoom: 1 }));
            }
            return;
        }
        if (fitPendingRef.current) {
            fitPendingRef.current = false;
            fitView();
        }
    }, [allMeasured, canvasSize, fitView, fitViewOnInit, defaultViewport, nodeWidth, setViewport]);

    useEffect(() => {
        const id = revealRef.current;
        if (!id || !geometries.has(id)) return;
        revealRef.current = null;
        const position = basePositions[id];
        if (!position) return;
        const size = nodeSize(id);
        const current = viewportRef.current;
        const left = position.x * current.zoom + current.x;
        const top = position.y * current.zoom + current.y;
        const right = left + size.width * current.zoom;
        const bottom = top + size.height * current.zoom;
        const width = canvasRef.current?.clientWidth ?? 0;
        const heightPx = canvasRef.current?.clientHeight ?? 0;
        if (left < 16 || top < 16 || right > width - 16 || bottom > heightPx - 16) centerOn(id);
    }, [basePositions, centerOn, geometries, nodeSize]);

    const zoomToLevel = useCallback(
        (level: number) => {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            zoomAt({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, level);
        },
        [zoomAt],
    );

    const zoomIn = useCallback(() => zoomToLevel(viewportRef.current.zoom * zoomStep), [zoomToLevel]);
    const zoomOut = useCallback(() => zoomToLevel(viewportRef.current.zoom / zoomStep), [zoomToLevel]);
    const resetZoom = useCallback(() => zoomToLevel(1), [zoomToLevel]);

    const runValidation = useCallback((): FlowIssue[] => {
        setValidationRequested(true);
        const result = validateFlow(valueRef.current, typeMapRef.current, propsRef.current.validate);
        announce(result.length ? `${result.length} issue${result.length === 1 ? '' : 's'} found` : 'No issues found');
        return result;
    }, [announce]);

    const undo = useCallback(() => {
        const previous = history.undo(valueRef.current);
        if (!previous) return;
        historyMarkRef.current = null;
        valueRef.current = previous;
        if (propsRef.current.value === undefined) setInternalValue(previous);
        propsRef.current.onChange?.(previous, { type: 'undo' });
        announce('Undone');
    }, [announce, history]);

    const redo = useCallback(() => {
        const next = history.redo(valueRef.current);
        if (!next) return;
        historyMarkRef.current = null;
        valueRef.current = next;
        if (propsRef.current.value === undefined) setInternalValue(next);
        propsRef.current.onChange?.(next, { type: 'redo' });
        announce('Redone');
    }, [announce, history]);

    const rootPoint = useCallback((client: FlowPoint): FlowPoint => {
        const rect = rootRef.current?.getBoundingClientRect();
        return { x: client.x - (rect?.left ?? 0), y: client.y - (rect?.top ?? 0) };
    }, []);

    const openPicker = useCallback(
        (request: FlowPickerRequest) => {
            setMenu(null);
            setAnchorPoint(rootPoint(request.anchor));
            setPicker({ request, element: null });
        },
        [rootPoint],
    );

    const openPickerFromElement = useCallback((element: HTMLElement, request: Omit<FlowPickerRequest, 'anchor'>) => {
        const rect = element.getBoundingClientRect();
        setMenu(null);
        setPicker({ request: { ...request, anchor: { x: rect.left, y: rect.bottom } }, element });
    }, []);

    const openMenu = useCallback(
        (request: FlowMenuRequest) => {
            setPicker(null);
            setAnchorPoint(rootPoint(request.anchor));
            setMenu({ request, element: null });
        },
        [rootPoint],
    );

    const openMenuFromElement = useCallback((element: HTMLElement, request: Omit<FlowMenuRequest, 'anchor'>) => {
        const rect = element.getBoundingClientRect();
        setPicker(null);
        setMenu({ request: { ...request, anchor: { x: rect.left, y: rect.bottom } }, element });
    }, []);

    const closePicker = useCallback(() => setPicker(null), []);
    const closeMenu = useCallback(() => setMenu(null), []);

    const handlePickerSelect = useCallback(
        (type: string) => {
            const request = picker?.request;
            setPicker(null);
            if (!request) return;
            if (request.insertEdgeId) insertOnEdge(request.insertEdgeId, type);
            else if (request.connectFrom) {
                const definition = typeMapRef.current.get(type);
                const width = definition?.width ?? nodeWidth;
                addNode(type, {
                    connectFrom: request.connectFrom,
                    position: request.position && layout === 'free' ? { x: request.position.x - width / 2, y: request.position.y } : undefined,
                });
            } else if (request.position && layout === 'free') {
                const width = typeMapRef.current.get(type)?.width ?? nodeWidth;
                addNode(type, { position: { x: request.position.x - width / 2, y: request.position.y - 20 } });
            } else addFromPalette(type);
        },
        [addFromPalette, addNode, insertOnEdge, layout, nodeWidth, picker],
    );

    const openInspectorFor = useCallback(
        (id: FlowId) => {
            setSelection([id], []);
            if (showInspector) setInspectorOpen(true);
        },
        [setSelection, showInspector],
    );

    const gestureDeps: FlowGestureDeps = {
        layout,
        readOnly,
        connectable,
        snapToGrid,
        gridSize,
        minZoom,
        maxZoom,
        zoomOnScroll,
        positions: basePositions,
        geometries,
        selectedNodeIds: selection.nodeIds,
        isLocked: (id) => !!valueRef.current.nodes.find((node) => node.id === id)?.locked,
        setSelection,
        commitMove,
        canConnect: (connection) => canConnect(valueRef.current, connection, typeMapRef.current, connectOptions),
        connect,
        openPickerAt: (client, world, connectFrom) => openPicker({ anchor: client, position: world, connectFrom }),
        nodeSize,
    };
    gestureDepsRef.current = gestureDeps;

    const positions = useMemo(
        () => (gestures.dragPositions ? { ...basePositions, ...gestures.dragPositions } : basePositions),
        [basePositions, gestures.dragPositions],
    );

    const routes = useMemo<FlowEdgeRoute[]>(() => {
        const result: FlowEdgeRoute[] = [];
        value.edges.forEach((edge) => {
            const sourcePosition = positions[edge.source];
            const targetPosition = positions[edge.target];
            if (!sourcePosition || !targetPosition) return;
            const start = getOutputAnchor(sourcePosition, geometries.get(edge.source), getPortOf(edge));
            const end = getInputAnchor(targetPosition, geometries.get(edge.target));
            if (!start || !end) return;
            const { path, mid } = buildEdgePath(start.point, start.side, end.point, end.side, edge.type ?? edgeType);
            result.push({ edge, path, mid, start: start.point, end: end.point, startSide: start.side });
        });
        return result;
    }, [value.edges, positions, geometries, edgeType]);

    const slotPaths = useMemo(() => {
        return slots
            .map((slot) => {
                const anchor = getOutputAnchor(positions[slot.sourceId] ?? { x: 0, y: 0 }, geometries.get(slot.sourceId), slot.portId);
                if (!anchor) return null;
                const end = vertical ? { x: slot.x, y: slot.y - 13 } : { x: slot.x - 13, y: slot.y };
                const { path } = buildEdgePath(anchor.point, anchor.side, end, vertical ? 'top' : 'left', edgeType === 'bezier' ? 'bezier' : 'smoothstep');
                return { key: slot.key, path };
            })
            .filter((entry): entry is { key: string; path: string } => !!entry);
    }, [slots, positions, geometries, vertical, edgeType]);

    const connectedPorts = useMemo(() => {
        const map = new Map<FlowId, Set<string>>();
        value.edges.forEach((edge) => {
            const set = map.get(edge.source);
            if (set) set.add(getPortOf(edge));
            else map.set(edge.source, new Set([getPortOf(edge)]));
        });
        const keys = new Map<FlowId, string>();
        map.forEach((set, id) => keys.set(id, [...set].sort().join('|')));
        return keys;
    }, [value.edges]);

    const { highlightedNodes, highlightedEdges } = useMemo(() => {
        const nodesSet = new Set<FlowId>(highlightPath ?? []);
        const edgesSet = new Set<FlowId>();
        if (highlightPath && highlightPath.length > 1) {
            for (let i = 0; i < highlightPath.length - 1; i += 1) {
                const from = highlightPath[i];
                const to = highlightPath[i + 1];
                value.edges.forEach((edge) => {
                    if (edge.source === from && edge.target === to) edgesSet.add(edge.id);
                });
            }
        }
        return { highlightedNodes: nodesSet, highlightedEdges: edgesSet };
    }, [highlightPath, value.edges]);

    const nodeLookup = useMemo(() => new Map(value.nodes.map((node) => [node.id, node])), [value.nodes]);

    const edgeLabelFor = useCallback(
        (route: FlowEdgeRoute) => {
            const source = nodeLookup.get(route.edge.source);
            const target = nodeLookup.get(route.edge.target);
            const port = source ? getOutputPorts(typeMap.get(source.type), source).find((p) => p.id === getPortOf(route.edge)) : undefined;
            return `connection from ${getNodeLabel(source, typeMap)}${port?.label ? ` (${port.label})` : ''} to ${getNodeLabel(target, typeMap)}`;
        },
        [nodeLookup, typeMap],
    );

    const pendingConnection = useMemo(() => {
        if (!gestures.pending) return null;
        const sourcePosition = positions[gestures.pending.sourceId];
        if (!sourcePosition) return null;
        const sourceAnchor = getOutputAnchor(sourcePosition, geometries.get(gestures.pending.sourceId), gestures.pending.portId);
        if (!sourceAnchor) return null;
        const { point, side } = sourceAnchor;
        const targetGeometry = gestures.pending.targetId ? geometries.get(gestures.pending.targetId) : undefined;
        const targetPosition = gestures.pending.targetId ? positions[gestures.pending.targetId] : undefined;
        const snapTarget = gestures.pending.valid && targetPosition ? getInputAnchor(targetPosition, targetGeometry) : null;
        const end = snapTarget?.point ?? gestures.pending.point;
        const endSide = snapTarget?.side ?? (vertical ? 'top' : 'left');
        return { path: buildEdgePath(point, side, end, endSide, edgeType).path, valid: gestures.pending.valid };
    }, [gestures.pending, geometries, positions, vertical, edgeType]);

    const pendingTarget = gestures.pending?.targetId ? { id: gestures.pending.targetId, valid: gestures.pending.valid } : null;

    const minimapNodes = useMemo<FlowMinimapNode[]>(
        () =>
            value.nodes.map((node) => {
                const position = positions[node.id] ?? { x: 0, y: 0 };
                const geometry = geometries.get(node.id);
                return {
                    id: node.id,
                    x: position.x,
                    y: position.y,
                    width: geometry?.width ?? nodeWidth,
                    height: geometry?.height ?? defaultNodeHeight,
                    color: node.color ?? typeMap.get(node.type)?.color,
                    selected: selectedNodes.has(node.id),
                };
            }),
        [value.nodes, positions, geometries, nodeWidth, typeMap, selectedNodes],
    );

    const visibleWorld: FlowRect = {
        x: -viewport.x / viewport.zoom,
        y: -viewport.y / viewport.zoom,
        width: canvasSize.width / viewport.zoom,
        height: canvasSize.height / viewport.zoom,
    };

    const handleMinimapNavigate = useCallback(
        (center: FlowPoint) => {
            const width = canvasRef.current?.clientWidth ?? 0;
            const heightPx = canvasRef.current?.clientHeight ?? 0;
            setViewport((current) => ({ zoom: current.zoom, x: width / 2 - center.x * current.zoom, y: heightPx / 2 - center.y * current.zoom }));
        },
        [setViewport],
    );

    const handleCanvasDrop = useCallback(
        (source: DragItem) => {
            if (source.itemType !== flowPaletteDragType) return;
            const point = getActiveDrag()?.currentPoint;
            if (point && document.elementFromPoint(point.x, point.y)?.closest('.eui-flow-add')) return;
            const type = (source.item as FlowPaletteDragItem).nodeType;
            addFromPalette(type, point ? clientToWorld(point) : undefined);
        },
        [addFromPalette, clientToWorld],
    );

    const handleCanvasContextMenu = useCallback(
        (event: React.MouseEvent) => {
            const target = event.target as HTMLElement;
            if (target.closest('[data-flow-node-id], [data-flow-edge-id], [data-flow-nodrag]')) return;
            event.preventDefault();
            openMenu({ anchor: { x: event.clientX, y: event.clientY }, worldPoint: clientToWorld({ x: event.clientX, y: event.clientY }) });
        },
        [clientToWorld, openMenu],
    );

    const handleAddFirst = useCallback(() => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const client = { x: rect.left + rect.width / 2 - 140, y: rect.top + rect.height / 2 + 60 };
        openPicker({ anchor: client, position: layout === 'free' ? viewportCenterWorld() : undefined });
    }, [layout, openPicker, viewportCenterWorld]);

    const selectAll = useCallback(
        () =>
            setSelection(
                valueRef.current.nodes.map((node) => node.id),
                valueRef.current.edges.map((edge) => edge.id),
            ),
        [setSelection],
    );

    const clearSelection = useCallback(() => setSelection([], []), [setSelection]);

    const openEdgeInspector = useCallback(
        (edgeId: FlowId) => {
            setSelection([], [edgeId]);
            if (showInspector) setInspectorOpen(true);
        },
        [setSelection, showInspector],
    );

    const menuItems = useFlowMenuItems({
        request: menu?.request ?? null,
        value,
        typeMap,
        readOnly,
        layout,
        showInspector,
        hasClipboard,
        openInspectorFor,
        openEdgeInspector,
        openPicker,
        duplicateNodes,
        toggleCollapse,
        disconnectNode,
        deleteNodes,
        deleteEdges,
        selectAll,
        paste,
        fitView,
        tidyUp,
    });

    const handleKeyDown = useFlowKeyboard({
        blocked: !!picker || !!menu,
        readOnly,
        layout,
        snapToGrid,
        gridSize,
        selectionRef,
        undo,
        redo,
        selectAll,
        clearSelection,
        copySelection,
        paste,
        duplicateNodes,
        deleteSelection,
        openInspectorFor,
        zoomIn,
        zoomOut,
        resetZoom,
        fitView,
        nudgeSelection,
        setViewport,
    });

    const opsRef = useRef<FlowOperations | null>(null);
    opsRef.current = {
        nodeClick: (event, id) => {
            const node = valueRef.current.nodes.find((n) => n.id === id);
            if (node) propsRef.current.onNodeClick?.(node, event);
        },
        nodeDoubleClick: (event, id) => {
            const node = valueRef.current.nodes.find((n) => n.id === id);
            if (!node) return;
            propsRef.current.onNodeDoubleClick?.(node, event);
            openInspectorFor(id);
        },
        nodeFocus: (id) => {
            if (!selectionRef.current.nodeIds.includes(id)) setSelection([id], []);
        },
        edgeClick: (event, id) => {
            event.stopPropagation();
            const additive = event.shiftKey || event.metaKey || event.ctrlKey;
            const current = selectionRef.current;
            if (additive) {
                setSelection(current.nodeIds, current.edgeIds.includes(id) ? current.edgeIds.filter((e) => e !== id) : [...current.edgeIds, id]);
            } else setSelection([], [id]);
            const edge = valueRef.current.edges.find((e) => e.id === id);
            if (edge) propsRef.current.onEdgeClick?.(edge, event);
        },
        edgeFocus: (id) => {
            if (!selectionRef.current.edgeIds.includes(id)) setSelection([], [id]);
        },
        openPicker,
        openPickerFromElement,
        openMenu,
        openMenuFromElement,
        updateNode,
        updateNodeData,
        toggleCollapse,
        deleteEdges,
        insertOnEdge,
        appendToPort: (nodeId, portId, type) => {
            addNode(type, { connectFrom: { nodeId, port: portId } });
        },
        relocateToEdge,
        relocateToPort,
        canRelocateToEdge,
        canRelocateToPort,
        addNodeAt: (type, world) => addFromPalette(type, world),
    };
    const ops = (): FlowOperations => opsRef.current as FlowOperations;

    const api = useMemo<FlowDesignerApi>(
        () => ({
            getValue: () => valueRef.current,
            getTypeMap: () => typeMapRef.current,
            getZoom: () => viewportRef.current.zoom,
            reportGeometry,
            nodePointerDown: gestures.nodePointerDown,
            portPointerDown: gestures.portPointerDown,
            nodeClick: (event, id) => ops().nodeClick(event, id),
            nodeDoubleClick: (event, id) => ops().nodeDoubleClick(event, id),
            nodeFocus: (id) => ops().nodeFocus(id),
            edgeClick: (event, id) => ops().edgeClick(event, id),
            edgeFocus: (id) => ops().edgeFocus(id),
            openPicker: (request) => ops().openPicker(request),
            openPickerFromElement: (element, request) => ops().openPickerFromElement(element, request),
            openMenu: (request) => ops().openMenu(request),
            openMenuFromElement: (element, request) => ops().openMenuFromElement(element, request),
            updateNode: (id, patch) => ops().updateNode(id, patch),
            updateNodeData: (id, patch) => ops().updateNodeData(id, patch),
            toggleCollapse: (id) => ops().toggleCollapse(id),
            deleteEdges: (ids) => ops().deleteEdges(ids),
            insertOnEdge: (edgeId, type) => ops().insertOnEdge(edgeId, type),
            appendToPort: (nodeId, portId, type) => ops().appendToPort(nodeId, portId, type),
            relocateToEdge: (nodeId, edgeId) => ops().relocateToEdge(nodeId, edgeId),
            relocateToPort: (nodeId, sourceId, portId) => ops().relocateToPort(nodeId, sourceId, portId),
            canRelocateToEdge: (nodeId, edgeId) => ops().canRelocateToEdge(nodeId, edgeId),
            canRelocateToPort: (nodeId, sourceId, portId) => ops().canRelocateToPort(nodeId, sourceId, portId),
            addNodeAt: (type, world) => ops().addNodeAt(type, world),
            clientToWorld,
            announce,
        }),
        [reportGeometry, gestures.nodePointerDown, gestures.portPointerDown, clientToWorld, announce],
    );

    const config = useMemo(
        () => ({ layout, direction, edgeType, readOnly, connectable, nodeWidth, containerId, renderNodeContent, renderEdgeLabel }),
        [layout, direction, edgeType, readOnly, connectable, nodeWidth, containerId, renderNodeContent, renderEdgeLabel],
    );

    const contextValue = useMemo<FlowDesignerContextValue>(() => ({ config, api }), [config, api]);

    const toolbarContext: FlowToolbarContext = {
        zoom: viewport.zoom,
        canUndo: history.canUndo,
        canRedo: history.canRedo,
        zoomIn,
        zoomOut,
        fitView,
        undo,
        redo,
    };

    useImperativeHandle(
        ref,
        (): FlowDesignerHandle => ({
            getValue: () => valueRef.current,
            setValue: (next) => commit(next, { type: 'replace' }),
            addNode: (type, options) =>
                options?.connectFrom || options?.position || layout === 'free'
                    ? addNode(type, options)
                    : addFromPalette(type, undefined, { data: options?.data, label: options?.label }),
            updateNode,
            removeNodes: deleteNodes,
            connect: (connection) => connect(connection),
            removeEdges: deleteEdges,
            select: (next) => setSelection(next.nodeIds ?? [], next.edgeIds ?? []),
            getSelection: () => selectionRef.current,
            clearSelection,
            fitView,
            zoomIn,
            zoomOut,
            setViewport: (next) => setViewport(() => next),
            getViewport: () => viewportRef.current,
            focusNode,
            tidyUp,
            undo,
            redo,
            validate: runValidation,
            toJSON: () => JSON.stringify(valueRef.current, null, 2),
        }),
        [addFromPalette, addNode, clearSelection, commit, connect, deleteEdges, deleteNodes, fitView, focusNode, layout, redo, runValidation, setSelection, setViewport, tidyUp, undo, updateNode, zoomIn, zoomOut],
    );

    const paletteVisible = showPalette && !readOnly && paletteOpen;
    const inspectorVisible = showInspector && inspectorOpen;
    const pickerAnchor = picker?.element ?? (picker ? anchorRef.current : null);
    const menuAnchor = menu?.element ?? (menu ? anchorRef.current : null);

    return (
        <FlowDesignerContext.Provider value={contextValue}>
            <div
                ref={rootRef}
                className={classNames('eui-flow-designer', className, `eui-flow-layout-${layout}`, `eui-flow-direction-${direction}`, {
                    'eui-flow-compact': compact,
                    'eui-flow-readonly': readOnly,
                    'eui-flow-has-palette': paletteVisible,
                    'eui-flow-has-inspector': inspectorVisible,
                })}
                style={
                    {
                        height,
                        '--eui-flow-palette-width': `${paletteWidth}px`,
                        '--eui-flow-inspector-width': `${inspectorWidth}px`,
                        ...style,
                    } as React.CSSProperties
                }
                role="application"
                aria-label={ariaLabel}
                aria-roledescription="flow designer"
                onKeyDown={handleKeyDown}
            >
                {paletteVisible && (
                    <FlowPalette
                        nodeTypes={nodeTypes}
                        value={value}
                        containerId={containerId}
                        title={paletteTitle}
                        onAdd={(type) => {
                            addFromPalette(type);
                            if (compact) setPaletteOpen(false);
                        }}
                        onClose={compact ? () => setPaletteOpen(false) : undefined}
                    />
                )}
                <div className="eui-flow-main">
                    <FlowCanvas
                        canvasRef={canvasRef}
                        containerId={containerId}
                        viewport={viewport}
                        background={background}
                        gridSize={gridSize}
                        layout={layout}
                        direction={direction}
                        readOnly={readOnly}
                        panning={gestures.panning}
                        nodes={value.nodes}
                        typeMap={typeMap}
                        positions={positions}
                        routes={routes}
                        slots={slots}
                        slotPaths={slotPaths}
                        selectedNodes={selectedNodes}
                        selectedEdges={selectedEdges}
                        highlightedNodes={highlightedNodes}
                        highlightedEdges={highlightedEdges}
                        hoveredEdge={hoveredEdge}
                        issuesByNode={issuesByNode}
                        connectedPorts={connectedPorts}
                        pending={pendingConnection}
                        pendingTarget={pendingTarget}
                        selectionBox={gestures.selectionBox}
                        showEdgeAddButtons={showEdgeAddButtons}
                        emptyMessage={emptyMessage}
                        edgeLabelFor={edgeLabelFor}
                        renderEdgeLabel={renderEdgeLabel}
                        onHoverEdge={setHoveredEdge}
                        onPointerDown={gestures.canvasPointerDown}
                        onContextMenu={handleCanvasContextMenu}
                        onCanvasDrop={handleCanvasDrop}
                        onAddFirst={handleAddFirst}
                    />
                    {showToolbar && (
                        <FlowToolbar
                            context={toolbarContext}
                            readOnly={readOnly}
                            showTidy={layout === 'free'}
                            minimapVisible={showMinimap && minimapOpen}
                            showPaletteToggle={showPalette && !readOnly}
                            showInspectorToggle={showInspector}
                            paletteOpen={paletteVisible}
                            inspectorOpen={inspectorVisible}
                            start={toolbarStart}
                            end={toolbarEnd}
                            onResetZoom={resetZoom}
                            onTidy={tidyUp}
                            onToggleMinimap={() => setMinimapOpen((open) => !open)}
                            onTogglePalette={() => setPaletteOpen((open) => !open)}
                            onToggleInspector={() => setInspectorOpen((open) => !open)}
                        />
                    )}
                    {showMinimap && minimapOpen && value.nodes.length > 0 && canvasSize.width > 0 && (
                        <FlowMinimap nodes={minimapNodes} visible={visibleWorld} onNavigate={handleMinimapNavigate} />
                    )}
                </div>
                {inspectorVisible && (
                    <FlowInspector
                        value={value}
                        typeMap={typeMap}
                        readOnly={readOnly}
                        allowSelfLoops={allowSelfLoops}
                        idPrefix={containerId}
                        selectedNodeIds={selection.nodeIds}
                        selectedEdgeIds={selection.edgeIds}
                        issues={issues}
                        issuesByNode={issuesByNode}
                        createItemId={createItemId}
                        renderInspector={renderInspector}
                        onClose={compact ? () => setInspectorOpen(false) : undefined}
                        onUpdateNode={updateNode}
                        onUpdateData={updateNodeData}
                        onUpdateEdge={updateEdge}
                        onConnectPort={connectPort}
                        onDuplicate={duplicateNodes}
                        onDeleteNodes={deleteNodes}
                        onDeleteEdges={deleteEdges}
                        onDeleteSelection={deleteSelection}
                        onFocusNode={focusNode}
                        onValidate={runValidation}
                    />
                )}
                <div
                    ref={anchorRef}
                    className="eui-flow-anchor"
                    style={anchorPoint ? { transform: `translate(${anchorPoint.x}px, ${anchorPoint.y}px)` } : undefined}
                    aria-hidden="true"
                />
                <FlowNodePicker
                    isOpen={!!picker}
                    anchor={pickerAnchor}
                    nodeTypes={nodeTypes}
                    value={value}
                    requireInput={!!(picker?.request.insertEdgeId || picker?.request.connectFrom)}
                    onSelect={handlePickerSelect}
                    onClose={closePicker}
                />
                <FlowMenu isOpen={!!menu} anchor={menuAnchor} items={menuItems} title="Actions" onClose={closeMenu} />
                <div className="eui-flow-sr-only" role="status" aria-live="polite">
                    {announcement}
                </div>
                <FlowDragAwareness rootRef={rootRef} />
            </div>
        </FlowDesignerContext.Provider>
    );
});

export default FlowDesigner;
