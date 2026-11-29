import classNames from 'classnames';
import React, { memo, ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Draggable } from '../drag-drop';
import { FlowNode, FlowNodeGeometry, FlowNodeRenderContext, FlowNodeTypeDefinition, FlowPoint, FlowPortGeometry, FlowPortSide } from './flow-types';
import { getOutputPorts, hasInput } from './flow-utils';
import { useFlowDesigner } from './FlowDesignerContext';
import FlowNodeHeader from './FlowNodeHeader';
import FlowNodePorts, { FlowPortLayout } from './FlowNodePorts';

export const flowNodeDragType = 'eui-flow-node';

interface FlowNodeViewProps {
    node: FlowNode;
    definition: FlowNodeTypeDefinition | undefined;
    position: FlowPoint;
    selected: boolean;
    highlighted: boolean;
    dimmed: boolean;
    errors: string[];
    connectedKey: string;
    connectState: 'valid' | 'invalid' | null;
}

const emptyErrors: string[] = [];

function defaultSummary(node: FlowNode, definition: FlowNodeTypeDefinition | undefined): ReactNode {
    if (definition?.summary) return definition.summary(node);
    if (node.description) return node.description;
    const field = definition?.fields?.find((f) => (f.type === 'text' || f.type === 'textarea') && typeof node.data?.[f.name] === 'string' && (node.data?.[f.name] as string).trim());
    return field ? (node.data?.[field.name] as string) : null;
}

function readPort(element: Element, origin: DOMRect, zoom: number): FlowPortGeometry {
    const rect = element.getBoundingClientRect();
    return {
        x: Math.round(((rect.left + rect.width / 2 - origin.left) / zoom) * 2) / 2,
        y: Math.round(((rect.top + rect.height / 2 - origin.top) / zoom) * 2) / 2,
        side: ((element as HTMLElement).dataset.side as FlowPortSide) ?? 'bottom',
    };
}

function FlowNodeView({ node, definition, position, selected, highlighted, dimmed, errors, connectedKey, connectState }: FlowNodeViewProps) {
    const { config, api } = useFlowDesigner();
    const elementRef = useRef<HTMLDivElement | null>(null);
    const ports = useMemo(() => getOutputPorts(definition, node), [definition, node]);
    const input = hasInput(definition);
    const vertical = config.direction === 'vertical';
    const labeled = ports.length > 1 || ports.some((port) => !!port.label);
    const portLayout: FlowPortLayout = !labeled ? 'single' : config.layout === 'pipeline' && vertical ? 'chips' : 'rows';
    const portSide: FlowPortSide = portLayout === 'rows' ? 'right' : portLayout === 'chips' ? 'bottom' : vertical ? 'bottom' : 'right';
    const inputSide: FlowPortSide = vertical ? 'top' : 'left';
    const width = definition?.width ?? config.nodeWidth;
    const title = node.label || definition?.label || node.type;
    const nodeErrors = errors.length ? errors : emptyErrors;
    const editable = !config.readOnly;
    const pipelineDrag = config.layout === 'pipeline' && editable && !node.locked;

    const measure = useCallback(() => {
        const element = elementRef.current;
        if (!element) return;
        const zoom = api.getZoom() || 1;
        const origin = element.getBoundingClientRect();
        const inputElement = element.querySelector('[data-flow-input]');
        const outputs: Record<string, FlowPortGeometry> = {};
        element.querySelectorAll('[data-flow-port]').forEach((portElement) => {
            const id = (portElement as HTMLElement).dataset.flowPort;
            if (id) outputs[id] = readPort(portElement, origin, zoom);
        });
        const geometry: FlowNodeGeometry = {
            width: element.offsetWidth,
            height: element.offsetHeight,
            input: inputElement ? readPort(inputElement, origin, zoom) : null,
            outputs,
        };
        api.reportGeometry(node.id, geometry);
    }, [api, node.id]);

    useLayoutEffect(() => {
        measure();
    }, [measure, node, ports, portLayout, nodeErrors.length, width, config.direction, config.layout]);

    useEffect(() => {
        const element = elementRef.current;
        if (!element || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => measure());
        observer.observe(element);
        return () => observer.disconnect();
    }, [measure]);

    useEffect(() => {
        return () => api.reportGeometry(node.id, null);
    }, [api, node.id]);

    const renderContext: FlowNodeRenderContext = useMemo(
        () => ({
            node,
            definition,
            selected,
            readOnly: config.readOnly,
            errors: nodeErrors,
            updateData: (patch) => api.updateNodeData(node.id, patch),
        }),
        [node, definition, selected, config.readOnly, nodeErrors, api],
    );

    const customContent = node.collapsed ? null : definition?.render?.(renderContext) ?? config.renderNodeContent?.(renderContext) ?? null;
    const content = node.collapsed ? null : customContent ?? defaultSummary(node, definition);
    const isCustomContent = customContent !== null && customContent !== undefined;

    const color = node.color ?? definition?.color;
    const typeLabel = definition?.label ?? node.type;
    const ariaLabel = `${title}${title !== typeLabel ? `, ${typeLabel}` : ''}${selected ? ', selected' : ''}${
        nodeErrors.length ? `, ${nodeErrors.length} issue${nodeErrors.length === 1 ? '' : 's'}` : ''
    }`;

    const header = (dragRef?: ((element: HTMLElement | null) => void) | null, dragging?: boolean) => (
        <FlowNodeHeader node={node} definition={definition} title={title} errors={nodeErrors} showMenu={editable} dragRef={dragRef} dragging={dragging} />
    );

    return (
        <div
            ref={elementRef}
            className={classNames('eui-flow-node', definition?.className, node.className, {
                'eui-flow-node-selected': selected,
                'eui-flow-node-highlighted': highlighted,
                'eui-flow-node-dimmed': dimmed,
                'eui-flow-node-invalid': nodeErrors.length > 0,
                'eui-flow-node-locked': node.locked,
                'eui-flow-node-collapsed': node.collapsed,
                'eui-flow-node-connect-valid': connectState === 'valid',
                'eui-flow-node-connect-invalid': connectState === 'invalid',
                'eui-flow-node-free': config.layout === 'free' && editable && !node.locked,
                [`eui-flow-node-ports-${portLayout}`]: ports.length > 0,
            })}
            style={
                {
                    transform: `translate(${position.x}px, ${position.y}px)`,
                    width,
                    ...(color ? { '--eui-flow-node-color': color } : {}),
                } as React.CSSProperties
            }
            data-flow-node-id={node.id}
            tabIndex={0}
            role="group"
            aria-roledescription="flow step"
            aria-label={ariaLabel}
            onPointerDown={(event) => api.nodePointerDown(event, node.id)}
            onClick={(event) => api.nodeClick(event, node.id)}
            onDoubleClick={(event) => api.nodeDoubleClick(event, node.id)}
            onFocus={(event) => {
                if (event.target === event.currentTarget) api.nodeFocus(node.id);
            }}
            onContextMenu={(event) => {
                if (!editable) return;
                event.preventDefault();
                event.stopPropagation();
                api.openMenu({ anchor: { x: event.clientX, y: event.clientY }, nodeId: node.id });
            }}
        >
            {input && <span className={classNames('eui-flow-input', `eui-flow-input-${inputSide}`)} data-flow-input="true" data-side={inputSide} aria-hidden="true" />}
            {pipelineDrag ? (
                <Draggable containerId={config.containerId} index={0} id={node.id} item={{ nodeId: node.id }} itemType={flowNodeDragType}>
                    {({ dragRef, isDragging }) => header(dragRef, isDragging)}
                </Draggable>
            ) : (
                header()
            )}
            {content !== null && content !== undefined && content !== '' && <div className={isCustomContent ? 'eui-flow-node-content' : 'eui-flow-node-body'}>{content}</div>}
            <FlowNodePorts
                nodeId={node.id}
                ports={ports}
                layout={portLayout}
                side={portSide}
                connectedKey={connectedKey}
                interactive={editable && config.connectable}
            />
        </div>
    );
}

export default memo(FlowNodeView);
