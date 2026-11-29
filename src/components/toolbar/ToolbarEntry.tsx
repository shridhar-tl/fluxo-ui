import React, { memo } from 'react';

import type { ToolbarItem } from './toolbar-types';
import { ToolbarButton } from './ToolbarButton';
import { ToolbarMenuButton } from './ToolbarMenuButton';
import { ToolbarSeparator, ToolbarControl, ToolbarSpacer, ToolbarText } from './ToolbarParts';
import { ToolbarToggleGroup } from './ToolbarToggleGroup';

interface ToolbarEntryProps {
    item: ToolbarItem;
}

const ToolbarEntryInner: React.FC<ToolbarEntryProps> = ({ item }) => {
    switch (item.type) {
        case 'separator':
            return <ToolbarSeparator />;
        case 'spacer':
            return <ToolbarSpacer />;
        case 'text':
            return <ToolbarText className={item.className}>{item.text}</ToolbarText>;
        case 'custom':
            return <ToolbarControl className={item.className}>{item.render()}</ToolbarControl>;
        case 'toggle':
            return (
                <ToolbarButton
                    label={item.label}
                    icon={item.icon}
                    shortcut={item.shortcut}
                    tooltip={item.tooltip}
                    showLabel={item.showLabel}
                    disabled={item.disabled}
                    pressed={item.pressed}
                    className={item.className}
                    onClick={() => item.onPressedChange(!item.pressed)}
                />
            );
        case 'toggle-group':
            return item.selection === 'multiple' ? (
                <ToolbarToggleGroup
                    selection="multiple"
                    label={item.label}
                    options={item.options}
                    showLabels={item.showLabels}
                    disabled={item.disabled}
                    value={item.value}
                    className={item.className}
                    onValueChange={item.onValueChange}
                />
            ) : (
                <ToolbarToggleGroup
                    selection="single"
                    label={item.label}
                    options={item.options}
                    showLabels={item.showLabels}
                    allowEmpty={item.allowEmpty}
                    disabled={item.disabled}
                    value={item.value}
                    className={item.className}
                    onValueChange={item.onValueChange}
                />
            );
        case 'menu':
            return (
                <ToolbarMenuButton
                    label={item.label}
                    icon={item.icon}
                    tooltip={item.tooltip}
                    showLabel={item.showLabel}
                    disabled={item.disabled}
                    entries={item.entries}
                    className={item.className}
                />
            );
        default:
            return (
                <ToolbarButton
                    label={item.label}
                    icon={item.icon}
                    shortcut={item.shortcut}
                    tooltip={item.tooltip}
                    showLabel={item.showLabel}
                    variant={item.variant}
                    badge={item.badge}
                    disabled={item.disabled}
                    className={item.className}
                    onClick={item.onClick}
                />
            );
    }
};

export const ToolbarEntry = memo(ToolbarEntryInner);
