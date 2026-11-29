import React, { useCallback } from 'react';

import cn from 'classnames';

import type { ToolbarToggleGroupProps } from './toolbar-types';
import { ToolbarButton } from './ToolbarButton';
import '../eui-base.scss';
import './toolbar.scss';

const ToolbarToggleGroup: React.FC<ToolbarToggleGroupProps> = (props) => {
    const { label, options, showLabels, disabled = false, className } = props;

    const isPressed = (value: string): boolean => (props.selection === 'multiple' ? props.value.includes(value) : props.value === value);

    const handleToggle = useCallback(
        (value: string) => {
            if (props.selection === 'multiple') {
                props.onValueChange(props.value.includes(value) ? props.value.filter((entry) => entry !== value) : [...props.value, value]);
                return;
            }
            if (props.value === value) {
                if (props.allowEmpty) props.onValueChange(null);
                return;
            }
            props.onValueChange(value);
        },
        [props],
    );

    return (
        <div role="group" aria-label={label} className={cn('eui-toolbar-group', 'eui-toolbar-group-attached', 'eui-toolbar-toggle-group', className)}>
            {options.map((option) => (
                <ToolbarButton
                    key={option.value}
                    label={option.label}
                    icon={option.icon}
                    shortcut={option.shortcut}
                    showLabel={showLabels}
                    pressed={isPressed(option.value)}
                    disabled={disabled || option.disabled}
                    onClick={() => handleToggle(option.value)}
                />
            ))}
        </div>
    );
};

export { ToolbarToggleGroup };
