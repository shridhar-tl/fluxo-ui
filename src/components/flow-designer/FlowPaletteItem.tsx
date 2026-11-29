import classNames from 'classnames';
import React, { memo } from 'react';
import { Draggable } from '../drag-drop';
import { FlowNodeTypeDefinition } from './flow-types';

export const flowPaletteDragType = 'eui-flow-palette';

interface FlowPaletteItemProps {
    definition: FlowNodeTypeDefinition;
    containerId: string;
    index: number;
    disabled: boolean;
    onAdd: (type: string) => void;
}

function FlowPaletteItem({ definition, containerId, index, disabled, onAdd }: FlowPaletteItemProps) {
    const icon = definition.icon ?? <span className="eui-flow-node-initial">{definition.label.charAt(0).toUpperCase()}</span>;
    const style = definition.color ? ({ '--eui-flow-node-color': definition.color } as React.CSSProperties) : undefined;

    return (
        <Draggable
            containerId={containerId}
            index={index}
            id={definition.type}
            item={{ nodeType: definition.type }}
            itemType={flowPaletteDragType}
            canDrag={!disabled}
        >
            {({ dragRef, isDragging }) => (
                <div
                    ref={dragRef}
                    className={classNames('eui-flow-palette-item', {
                        'eui-flow-palette-item-disabled': disabled,
                        'eui-flow-palette-item-dragging': isDragging,
                    })}
                    style={style}
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-disabled={disabled || undefined}
                    aria-label={`Add ${definition.label}${definition.description ? `. ${definition.description}` : ''}`}
                    title={disabled ? `${definition.label} has reached its limit` : definition.description}
                    onClick={() => !disabled && onAdd(definition.type)}
                    onKeyDown={(event) => {
                        if (disabled) return;
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onAdd(definition.type);
                        }
                    }}
                >
                    <span className="eui-flow-node-icon" aria-hidden="true">
                        {icon}
                    </span>
                    <span className="eui-flow-palette-text">
                        <span className="eui-flow-palette-label">{definition.label}</span>
                        {definition.description && <span className="eui-flow-palette-description">{definition.description}</span>}
                    </span>
                </div>
            )}
        </Draggable>
    );
}

export default memo(FlowPaletteItem);
