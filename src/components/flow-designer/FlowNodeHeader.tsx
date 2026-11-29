import classNames from 'classnames';
import React from 'react';
import { MoreHorizontalIcon, WarningIcon } from '../../assets/icons';
import { Button } from '../Button';
import { FlowNode, FlowNodeTypeDefinition } from './flow-types';
import { useFlowDesigner } from './FlowDesignerContext';

interface FlowNodeHeaderProps {
    node: FlowNode;
    definition: FlowNodeTypeDefinition | undefined;
    title: string;
    errors: string[];
    showMenu: boolean;
    dragRef?: ((element: HTMLElement | null) => void) | null;
    dragging?: boolean;
}

function FlowNodeHeader({ node, definition, title, errors, showMenu, dragRef, dragging }: FlowNodeHeaderProps) {
    const { api } = useFlowDesigner();
    const typeLabel = definition?.label ?? node.type;
    const icon = definition?.icon ?? <span className="eui-flow-node-initial">{typeLabel.charAt(0).toUpperCase()}</span>;

    return (
        <div
            ref={dragRef ?? undefined}
            className={classNames('eui-flow-node-header', { 'eui-flow-node-header-draggable': !!dragRef, 'eui-flow-node-header-dragging': dragging })}
        >
            <span className="eui-flow-node-icon" aria-hidden="true">
                {icon}
            </span>
            <span className="eui-flow-node-titles">
                <span className="eui-flow-node-title">{title}</span>
                {title !== typeLabel && <span className="eui-flow-node-type">{typeLabel}</span>}
            </span>
            {errors.length > 0 && (
                <span className="eui-flow-node-issues" title={errors.join('\n')} role="img" aria-label={`${errors.length} issue${errors.length === 1 ? '' : 's'}`}>
                    <WarningIcon aria-hidden="true" />
                    <span>{errors.length}</span>
                </span>
            )}
            {showMenu && (
                <Button
                    className="eui-flow-node-menu"
                    leftIcon={MoreHorizontalIcon}
                    size="xs"
                    layout="plain"
                    ariaLabel={`Actions for ${title}`}
                    aria-haspopup="menu"
                    title="Step actions"
                    onClick={(event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) =>
                        api.openMenuFromElement(event.currentTarget as HTMLElement, { nodeId: node.id })
                    }
                />
            )}
        </div>
    );
}

export default FlowNodeHeader;
