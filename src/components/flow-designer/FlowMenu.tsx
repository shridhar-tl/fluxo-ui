import classNames from 'classnames';
import React, { memo, useMemo } from 'react';
import { Popover } from '../Popover';
import type { ListItem } from '../../types';

export interface FlowMenuItem {
    id: string;
    label: string;
    icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    disabled?: boolean;
    danger?: boolean;
    action: () => void;
}

interface FlowMenuProps {
    isOpen: boolean;
    anchor: HTMLElement | null;
    items: FlowMenuItem[];
    title: string;
    onClose: () => void;
}

function FlowMenu({ isOpen, anchor, items, title, onClose }: FlowMenuProps) {
    const listItems = useMemo<ListItem[]>(
        () => items.map((item) => ({ label: item.label, value: item.id, disabled: item.disabled, menuItem: item })),
        [items],
    );

    return (
        <Popover
            isOpen={isOpen}
            onClose={onClose}
            triggerElement={anchor}
            items={listItems}
            width="220px"
            mobileTitle={title}
            className="eui-flow-menu"
            onSelect={(item) => {
                const menuItem = item.menuItem as FlowMenuItem;
                if (menuItem.disabled) return;
                onClose();
                menuItem.action();
            }}
            renderItemContent={(item) => {
                const menuItem = item.menuItem as FlowMenuItem;
                const Icon = menuItem.icon;
                return (
                    <span className={classNames('eui-flow-menu-item', { 'eui-flow-menu-item-danger': menuItem.danger })}>
                        {Icon && <Icon className="eui-flow-menu-icon" aria-hidden="true" />}
                        <span>{menuItem.label}</span>
                    </span>
                );
            }}
        />
    );
}

export default memo(FlowMenu);
