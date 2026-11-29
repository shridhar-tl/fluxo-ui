import React, { memo } from 'react';

import cn from 'classnames';

import Icon from '../Icon';
import { Tooltip } from '../tooltip/Tooltip';
import { useToolbarContext } from './toolbar-context';
import type { ToolbarButtonProps } from './toolbar-types';
import { buildTooltip, focusAttribute } from './toolbar-utils';
import '../eui-base.scss';
import './toolbar.scss';

const focusProps = { [focusAttribute]: 'true' };

const ToolbarButtonInner: React.FC<ToolbarButtonProps> = ({
    label,
    icon,
    shortcut,
    tooltip,
    showLabel,
    variant = 'default',
    pressed,
    badge,
    disabled = false,
    onClick,
    className,
    id,
}) => {
    const context = useToolbarContext();
    const labelVisible = showLabel ?? !icon;
    const isDisabled = disabled || context.disabled;
    const tooltipContent =
        tooltip === false || !context.showTooltips
            ? null
            : (tooltip ?? (!labelVisible || shortcut ? buildTooltip(label, shortcut) : null));

    const button = (
        <button
            {...focusProps}
            id={id}
            type="button"
            tabIndex={-1}
            className={cn(
                'eui-toolbar-button',
                `eui-toolbar-button-${variant}`,
                {
                    'eui-toolbar-button-pressed': pressed,
                    'eui-toolbar-button-icon-only': !labelVisible,
                    'eui-toolbar-button-label-bottom': labelVisible && icon && context.labelPlacement === 'bottom',
                },
                className,
            )}
            aria-label={labelVisible ? undefined : label}
            aria-pressed={pressed === undefined ? undefined : pressed}
            disabled={isDisabled}
            onClick={onClick}
        >
            {icon && <Icon icon={icon} className="eui-toolbar-button-icon" />}
            {labelVisible && <span className="eui-toolbar-button-label">{label}</span>}
            {badge !== undefined && badge !== null && (
                <span className="eui-toolbar-button-badge" aria-hidden="true">
                    {badge}
                </span>
            )}
            {(typeof badge === 'string' || typeof badge === 'number') && <span className="eui-visually-hidden">{`, ${badge}`}</span>}
        </button>
    );

    if (!tooltipContent) return button;
    return <Tooltip content={tooltipContent}>{button}</Tooltip>;
};

export const ToolbarButton = memo(ToolbarButtonInner);
