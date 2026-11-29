import classNames from 'classnames';
import { memo, useMemo } from 'react';
import { FlowEdgeRoute, FlowId } from './flow-types';
import { useFlowDesigner } from './FlowDesignerContext';

export interface FlowPendingConnection {
    path: string;
    valid: boolean | null;
}

interface FlowEdgesLayerProps {
    routes: FlowEdgeRoute[];
    slotPaths: Array<{ key: string; path: string }>;
    selectedEdges: Set<FlowId>;
    highlightedEdges: Set<FlowId>;
    hoveredEdge: FlowId | null;
    pending: FlowPendingConnection | null;
    labelFor: (route: FlowEdgeRoute) => string;
    onHover: (id: FlowId | null) => void;
}

function markerKey(color: string): string {
    return color.replace(/[^a-zA-Z0-9]/g, '');
}

function FlowEdgesLayer({ routes, slotPaths, selectedEdges, highlightedEdges, hoveredEdge, pending, labelFor, onHover }: FlowEdgesLayerProps) {
    const { config, api } = useFlowDesigner();
    const prefix = `${config.containerId}-arrow`;
    const customColors = useMemo(() => {
        const set = new Set<string>();
        routes.forEach((route) => {
            if (route.edge.color) set.add(route.edge.color);
        });
        return [...set];
    }, [routes]);

    const markerFor = (route: FlowEdgeRoute): string => {
        if (selectedEdges.has(route.edge.id)) return `url(#${prefix}-selected)`;
        if (highlightedEdges.has(route.edge.id)) return `url(#${prefix}-highlight)`;
        if (route.edge.color) return `url(#${prefix}-${markerKey(route.edge.color)})`;
        return `url(#${prefix}-default)`;
    };

    const marker = (id: string, className: string, color?: string) => (
        <marker key={id} id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
            <path d="M 0 0.8 L 9.2 5 L 0 9.2 Z" className={className} style={color ? { fill: color } : undefined} />
        </marker>
    );

    return (
        <svg className="eui-flow-edges" aria-hidden={routes.length === 0 ? true : undefined}>
            <defs>
                {marker(`${prefix}-default`, 'eui-flow-marker')}
                {marker(`${prefix}-selected`, 'eui-flow-marker eui-flow-marker-selected')}
                {marker(`${prefix}-highlight`, 'eui-flow-marker eui-flow-marker-highlight')}
                {marker(`${prefix}-pending`, 'eui-flow-marker eui-flow-marker-pending')}
                {customColors.map((color) => marker(`${prefix}-${markerKey(color)}`, 'eui-flow-marker', color))}
            </defs>
            {slotPaths.map((slot) => (
                <path key={slot.key} d={slot.path} className="eui-flow-slot-line" />
            ))}
            {routes.map((route) => {
                const { edge } = route;
                const selected = selectedEdges.has(edge.id);
                const highlighted = highlightedEdges.has(edge.id);
                return (
                    <g
                        key={edge.id}
                        className={classNames('eui-flow-edge', {
                            'eui-flow-edge-selected': selected,
                            'eui-flow-edge-highlighted': highlighted,
                            'eui-flow-edge-hovered': hoveredEdge === edge.id,
                            'eui-flow-edge-animated': edge.animated || highlighted,
                            'eui-flow-edge-dashed': edge.dashed,
                        })}
                        data-flow-edge-id={edge.id}
                        tabIndex={0}
                        role="button"
                        aria-label={labelFor(route)}
                        aria-pressed={selected}
                        onPointerEnter={() => onHover(edge.id)}
                        onPointerLeave={() => onHover(null)}
                        onClick={(event) => api.edgeClick(event, edge.id)}
                        onFocus={() => api.edgeFocus(edge.id)}
                        onContextMenu={(event) => {
                            if (config.readOnly) return;
                            event.preventDefault();
                            event.stopPropagation();
                            api.openMenu({ anchor: { x: event.clientX, y: event.clientY }, edgeId: edge.id });
                        }}
                    >
                        <path d={route.path} className="eui-flow-edge-hit" />
                        <path d={route.path} className="eui-flow-edge-path" markerEnd={markerFor(route)} style={edge.color && !selected && !highlighted ? { stroke: edge.color } : undefined} />
                    </g>
                );
            })}
            {pending && (
                <path
                    d={pending.path}
                    className={classNames('eui-flow-pending', {
                        'eui-flow-pending-valid': pending.valid === true,
                        'eui-flow-pending-invalid': pending.valid === false,
                    })}
                    markerEnd={`url(#${prefix}-pending)`}
                />
            )}
        </svg>
    );
}

export default memo(FlowEdgesLayer);
