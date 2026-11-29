import classNames from 'classnames';
import React, { memo, useCallback } from 'react';
import { PlusIcon } from '../../assets/icons';
import { Button } from '../Button';
import { Droppable } from '../drag-drop';
import { getActiveDrag } from '../drag-drop/core/registry';
import type { DragItem } from '../drag-drop';
import { FlowId, FlowNodeDragItem, FlowPaletteDragItem, FlowPoint } from './flow-types';
import { canAddType, hasInput } from './flow-utils';
import { useFlowDesigner } from './FlowDesignerContext';
import { flowNodeDragType } from './FlowNodeView';
import { flowPaletteDragType } from './FlowPaletteItem';

interface FlowAddButtonProps {
    position: FlowPoint;
    edgeId?: FlowId;
    sourceId?: FlowId;
    portId?: string;
    ariaLabel: string;
    visible: boolean;
    variant: 'edge' | 'slot';
}

const acceptTypes = [flowPaletteDragType, flowNodeDragType];

const acceptAll = () => true;

function FlowAddButton({ position, edgeId, sourceId, portId, ariaLabel, visible, variant }: FlowAddButtonProps) {
    const { api } = useFlowDesigner();

    const isAllowed = useCallback(
        (item: DragItem) => {
            if (item.itemType === flowPaletteDragType) {
                const definition = api.getTypeMap().get((item.item as FlowPaletteDragItem).nodeType);
                return !!definition && canAddType(api.getValue(), definition) && hasInput(definition);
            }
            if (item.itemType === flowNodeDragType) {
                const nodeId = (item.item as FlowNodeDragItem).nodeId;
                if (edgeId) return api.canRelocateToEdge(nodeId, edgeId);
                if (sourceId && portId) return api.canRelocateToPort(nodeId, sourceId, portId);
            }
            return false;
        },
        [api, edgeId, sourceId, portId],
    );

    const handleDrop = useCallback(
        (source: DragItem) => {
            if (!isAllowed(source)) {
                api.announce('That step cannot go here');
                return;
            }
            if (source.itemType === flowPaletteDragType) {
                const type = (source.item as FlowPaletteDragItem).nodeType;
                if (edgeId) api.insertOnEdge(edgeId, type);
                else if (sourceId && portId) api.appendToPort(sourceId, portId, type);
                return;
            }
            const nodeId = (source.item as FlowNodeDragItem).nodeId;
            if (edgeId) api.relocateToEdge(nodeId, edgeId);
            else if (sourceId && portId) api.relocateToPort(nodeId, sourceId, portId);
        },
        [api, edgeId, sourceId, portId, isAllowed],
    );

    const handleClick = useCallback(
        (event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
            event.stopPropagation();
            const element = event.currentTarget as HTMLElement;
            if (edgeId) api.openPickerFromElement(element, { insertEdgeId: edgeId });
            else if (sourceId && portId) api.openPickerFromElement(element, { connectFrom: { nodeId: sourceId, port: portId } });
        },
        [api, edgeId, sourceId, portId],
    );

    return (
        <Droppable
            containerId={`${edgeId ?? `${sourceId}:${portId}`}-add`}
            index={0}
            accept={acceptTypes}
            canDrop={acceptAll}
            onDrop={handleDrop}
            dropIndicator="none"
        >
            {({ dropRef, isOver }) => {
                const active = isOver ? getActiveDrag() : null;
                const allowed = active ? isAllowed(active.item) : false;
                return (
                    <div className="eui-flow-anchor-point" style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
                        <div
                            ref={dropRef}
                            className={classNames('eui-flow-add', `eui-flow-add-${variant}`, {
                                'eui-flow-add-visible': visible || isOver,
                                'eui-flow-add-over': isOver && allowed,
                                'eui-flow-add-denied': isOver && !allowed,
                            })}
                            data-flow-nodrag="true"
                        >
                            <Button
                                className="eui-flow-add-button"
                                leftIcon={PlusIcon}
                                size="xs"
                                layout="rounded"
                                ariaLabel={ariaLabel}
                                title={ariaLabel}
                                onClick={handleClick}
                            />
                        </div>
                    </div>
                );
            }}
        </Droppable>
    );
}

export default memo(FlowAddButton);
