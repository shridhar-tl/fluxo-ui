import classNames from 'classnames';
import React, { memo, MutableRefObject, ReactNode, useCallback, useRef } from 'react';
import { TidyLayoutIcon } from '../../assets/icons';
import { Droppable } from '../drag-drop';
import type { DragItem } from '../drag-drop';
import { EmptyState } from '../empty-state';
import {
    FlowBackground,
    FlowDirection,
    FlowEdge,
    FlowEdgeRoute,
    FlowId,
    FlowLayoutMode,
    FlowLayoutSlot,
    FlowNode,
    FlowPoint,
    FlowViewport,
} from './flow-types';
import { FlowRect } from './flow-geometry';
import { FlowTypeMap } from './flow-utils';
import FlowAddButton from './FlowAddButton';
import FlowEdgesLayer, { FlowPendingConnection } from './FlowEdgesLayer';
import FlowNodeView from './FlowNodeView';
import { flowPaletteDragType } from './FlowPaletteItem';

interface FlowCanvasProps {
    canvasRef: MutableRefObject<HTMLDivElement | null>;
    containerId: string;
    viewport: FlowViewport;
    background: FlowBackground;
    gridSize: number;
    layout: FlowLayoutMode;
    direction: FlowDirection;
    readOnly: boolean;
    panning: boolean;
    nodes: FlowNode[];
    typeMap: FlowTypeMap;
    positions: Record<FlowId, FlowPoint>;
    routes: FlowEdgeRoute[];
    slots: FlowLayoutSlot[];
    slotPaths: Array<{ key: string; path: string }>;
    selectedNodes: Set<FlowId>;
    selectedEdges: Set<FlowId>;
    highlightedNodes: Set<FlowId>;
    highlightedEdges: Set<FlowId>;
    hoveredEdge: FlowId | null;
    issuesByNode: Map<FlowId, string[]>;
    connectedPorts: Map<FlowId, string>;
    pending: FlowPendingConnection | null;
    pendingTarget: { id: FlowId; valid: boolean | null } | null;
    selectionBox: FlowRect | null;
    showEdgeAddButtons: boolean;
    emptyMessage?: ReactNode;
    edgeLabelFor: (route: FlowEdgeRoute) => string;
    renderEdgeLabel?: (edge: FlowEdge) => ReactNode;
    onHoverEdge: (id: FlowId | null) => void;
    onPointerDown: (event: React.PointerEvent) => void;
    onContextMenu: (event: React.MouseEvent) => void;
    onCanvasDrop: (source: DragItem) => void;
    onAddFirst: () => void;
}

const emptyErrors: string[] = [];
const acceptPalette = [flowPaletteDragType];

function backgroundStyle(background: FlowBackground, gridSize: number, viewport: FlowViewport): React.CSSProperties {
    if (background === 'none') return {};
    const size = gridSize * viewport.zoom;
    const position = `${viewport.x}px ${viewport.y}px`;
    if (background === 'lines') {
        return {
            backgroundImage:
                'linear-gradient(to right, var(--eui-flow-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--eui-flow-grid) 1px, transparent 1px)',
            backgroundSize: `${size}px ${size}px`,
            backgroundPosition: position,
        };
    }
    if (background === 'cross') {
        const major = size * 5;
        return {
            backgroundImage:
                'linear-gradient(to right, var(--eui-flow-grid-strong) 1px, transparent 1px), linear-gradient(to bottom, var(--eui-flow-grid-strong) 1px, transparent 1px), linear-gradient(to right, var(--eui-flow-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--eui-flow-grid) 1px, transparent 1px)',
            backgroundSize: `${major}px ${major}px, ${major}px ${major}px, ${size}px ${size}px, ${size}px ${size}px`,
            backgroundPosition: position,
        };
    }
    const dot = Math.max(1, Math.min(1.6, viewport.zoom * 1.2));
    return {
        backgroundImage: `radial-gradient(circle, var(--eui-flow-grid-strong) ${dot}px, transparent ${dot + 0.4}px)`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: position,
    };
}

function FlowCanvas(props: FlowCanvasProps) {
    const {
        canvasRef,
        containerId,
        viewport,
        background,
        gridSize,
        layout,
        readOnly,
        panning,
        nodes,
        typeMap,
        positions,
        routes,
        slots,
        slotPaths,
        selectedNodes,
        selectedEdges,
        highlightedNodes,
        highlightedEdges,
        hoveredEdge,
        issuesByNode,
        connectedPorts,
        pending,
        pendingTarget,
        selectionBox,
        showEdgeAddButtons,
        emptyMessage,
        edgeLabelFor,
        renderEdgeLabel,
        onHoverEdge,
        onPointerDown,
        onContextMenu,
        onCanvasDrop,
        onAddFirst,
    } = props;

    const hasHighlight = highlightedNodes.size > 0;
    const showAdd = !readOnly && showEdgeAddButtons;

    const dropRefHolder = useRef<((element: HTMLDivElement | null) => void) | null>(null);
    const setCanvasElement = useCallback(
        (element: HTMLDivElement | null) => {
            canvasRef.current = element;
            dropRefHolder.current?.(element);
        },
        [canvasRef],
    );

    return (
        <Droppable
            containerId={`${containerId}-canvas`}
            index={0}
            accept={acceptPalette}
            canDrop={!readOnly}
            dropIndicator="none"
            greedy={false}
            onDrop={(source) => onCanvasDrop(source)}
        >
            {({ dropRef, isOverCurrent }) => {
                dropRefHolder.current = dropRef;
                return (
                <div
                    ref={setCanvasElement}
                    className={classNames('eui-flow-canvas', {
                        'eui-flow-canvas-panning': panning,
                        'eui-flow-canvas-drop': isOverCurrent,
                        'eui-flow-canvas-connecting': !!pending,
                    })}
                    style={backgroundStyle(background, gridSize, viewport)}
                    onPointerDown={onPointerDown}
                    onContextMenu={onContextMenu}
                >
                    <div
                        className="eui-flow-world"
                        style={{ transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})` }}
                    >
                        <FlowEdgesLayer
                            routes={routes}
                            slotPaths={slotPaths}
                            selectedEdges={selectedEdges}
                            highlightedEdges={highlightedEdges}
                            hoveredEdge={hoveredEdge}
                            pending={pending}
                            labelFor={edgeLabelFor}
                            onHover={onHoverEdge}
                        />
                        {nodes.map((node) => (
                            <FlowNodeView
                                key={node.id}
                                node={node}
                                definition={typeMap.get(node.type)}
                                position={positions[node.id] ?? { x: 0, y: 0 }}
                                selected={selectedNodes.has(node.id)}
                                highlighted={highlightedNodes.has(node.id)}
                                dimmed={hasHighlight && !highlightedNodes.has(node.id)}
                                errors={issuesByNode.get(node.id) ?? emptyErrors}
                                connectedKey={connectedPorts.get(node.id) ?? ''}
                                connectState={pendingTarget?.id === node.id ? (pendingTarget.valid ? 'valid' : 'invalid') : null}
                            />
                        ))}
                        {routes.map((route) => {
                            const labelContent = renderEdgeLabel ? renderEdgeLabel(route.edge) : route.edge.label;
                            const hasLabel = labelContent !== undefined && labelContent !== null && labelContent !== '';
                            if (!showAdd && !hasLabel) return null;
                            return (
                                <div key={route.edge.id} onPointerEnter={() => onHoverEdge(route.edge.id)} onPointerLeave={() => onHoverEdge(null)}>
                                    {hasLabel && (
                                        <div className="eui-flow-anchor-point" style={{ transform: `translate(${route.mid.x}px, ${route.mid.y}px)` }}>
                                            <div className={classNames('eui-flow-edge-label-wrap', { 'eui-flow-edge-label-wrap-beside': showAdd })}>
                                                <span className="eui-flow-edge-label">{labelContent}</span>
                                            </div>
                                        </div>
                                    )}
                                    {showAdd && (
                                        <FlowAddButton
                                            position={route.mid}
                                            edgeId={route.edge.id}
                                            variant="edge"
                                            visible={layout === 'pipeline' || hoveredEdge === route.edge.id || selectedEdges.has(route.edge.id)}
                                            ariaLabel={`Insert a step on ${edgeLabelFor(route)}`}
                                        />
                                    )}
                                </div>
                            );
                        })}
                        {showAdd &&
                            slots.map((slot) => (
                                <FlowAddButton
                                    key={slot.key}
                                    position={{ x: slot.x, y: slot.y }}
                                    sourceId={slot.sourceId}
                                    portId={slot.portId}
                                    variant="slot"
                                    visible
                                    ariaLabel={`Add a step after ${nodes.find((node) => node.id === slot.sourceId)?.label ?? 'this step'}${slot.label ? ` (${slot.label})` : ''}`}
                                />
                            ))}
                        {selectionBox && (
                            <div
                                className="eui-flow-selection-box"
                                style={{
                                    transform: `translate(${selectionBox.x}px, ${selectionBox.y}px)`,
                                    width: selectionBox.width,
                                    height: selectionBox.height,
                                }}
                            />
                        )}
                    </div>
                    {nodes.length === 0 && (
                        <div className="eui-flow-empty" data-flow-nodrag="true">
                            <EmptyState
                                title="Start building your flow"
                                description={emptyMessage ?? (readOnly ? 'This flow has no steps yet.' : 'Drag a step from the panel, or add the first step here.')}
                                size="sm"
                                icon={TidyLayoutIcon}
                                action={readOnly ? undefined : { label: 'Add first step', variant: 'primary', onClick: onAddFirst }}
                            />
                        </div>
                    )}
                </div>
                );
            }}
        </Droppable>
    );
}

export default memo(FlowCanvas);
