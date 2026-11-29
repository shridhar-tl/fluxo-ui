import React, { memo, useCallback, useId, useRef, useState } from 'react';

import cn from 'classnames';

import { ChevronDownIcon } from '../../assets/icons';
import Icon from '../Icon';
import { Tooltip } from '../tooltip/Tooltip';
import { useToolbarContext } from './toolbar-context';
import type { ToolbarMenuButtonProps } from './toolbar-types';
import { focusAttribute } from './toolbar-utils';
import { ToolbarMenuPanel } from './ToolbarMenuPanel';
import '../eui-base.scss';
import './toolbar.scss';

const focusProps = { [focusAttribute]: 'true' };

const ToolbarMenuButtonInner: React.FC<ToolbarMenuButtonProps> = ({
    label,
    entries,
    icon,
    tooltip,
    showLabel,
    showCaret,
    disabled = false,
    placement = 'bottom-start',
    className,
    id,
}) => {
    const context = useToolbarContext();
    const generatedId = useId();
    const triggerId = id ?? `eui-toolbar-menu-${generatedId.replace(/:/g, '')}`;
    const menuId = `${triggerId}-panel`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [initialFocus, setInitialFocus] = useState<'first' | 'last'>('first');

    const labelVisible = showLabel ?? !icon;
    const caretVisible = showCaret ?? labelVisible;
    const isDisabled = disabled || context.disabled;
    const tooltipContent = tooltip === false || !context.showTooltips ? null : (tooltip ?? (labelVisible ? null : label));

    const close = useCallback((restoreFocus: boolean) => {
        setOpen(false);
        if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    }, []);

    const openWith = (focus: 'first' | 'last') => {
        setInitialFocus(focus);
        setOpen(true);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        const openKey = context.orientation === 'vertical' ? 'ArrowRight' : 'ArrowDown';
        if (event.key === openKey) {
            event.preventDefault();
            openWith('first');
        } else if (event.key === 'ArrowUp' && context.orientation === 'horizontal') {
            event.preventDefault();
            openWith('last');
        }
    };

    const trigger = (
        <button
            {...focusProps}
            ref={triggerRef}
            id={triggerId}
            type="button"
            tabIndex={-1}
            className={cn(
                'eui-toolbar-button',
                'eui-toolbar-button-default',
                'eui-toolbar-menu-trigger',
                {
                    'eui-toolbar-button-icon-only': !labelVisible && !caretVisible,
                    'eui-toolbar-button-label-bottom': labelVisible && icon && context.labelPlacement === 'bottom',
                    'eui-toolbar-button-open': open,
                },
                className,
            )}
            aria-label={labelVisible ? undefined : label}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            disabled={isDisabled}
            onClick={() => (open ? close(false) : openWith('first'))}
            onKeyDown={handleKeyDown}
        >
            {icon && <Icon icon={icon} className="eui-toolbar-button-icon" />}
            {labelVisible && <span className="eui-toolbar-button-label">{label}</span>}
            {caretVisible && <Icon icon={ChevronDownIcon} className="eui-toolbar-caret" />}
        </button>
    );

    return (
        <>
            {tooltipContent ? <Tooltip content={tooltipContent}>{trigger}</Tooltip> : trigger}
            {open && (
                <ToolbarMenuPanel
                    id={menuId}
                    labelledBy={triggerId}
                    anchorRef={triggerRef}
                    entries={entries}
                    placement={placement}
                    initialFocus={initialFocus}
                    onClose={close}
                />
            )}
        </>
    );
};

export const ToolbarMenuButton = memo(ToolbarMenuButtonInner);
