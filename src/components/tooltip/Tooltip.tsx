import React, { Children, cloneElement, isValidElement, useCallback, useEffect, useId, useRef } from 'react';
import { PlacementCorners } from '../../types';
import { hideTooltip, hideTooltipById, showTooltip, TooltipOptions } from './tooltip-api';

interface TooltipProps {
    content: React.ReactNode | string;
    title?: React.ReactNode;
    placement?: PlacementCorners;
    timeout?: number;
    showDelay?: number;
    maxWidth?: string;
    className?: string;
    children: React.ReactElement;
    longPressMs?: number;
}

const canHover = () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
};

export const Tooltip: React.FC<TooltipProps> = ({
    content,
    title,
    placement = 'auto',
    timeout = 1500,
    showDelay = 0,
    maxWidth,
    className,
    children,
    longPressMs = 500,
}) => {
    const longPressTimerRef = useRef<number | null>(null);
    const showTimerRef = useRef<number | null>(null);
    const wasLongPressRef = useRef(false);
    const generatedId = useId();
    const tooltipId = `eui-tooltip-${generatedId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const clearTimer = useCallback((timerRef: React.MutableRefObject<number | null>) => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(
        () => () => {
            clearTimer(showTimerRef);
            clearTimer(longPressTimerRef);
            hideTooltipById(tooltipId);
        },
        [tooltipId, clearTimer],
    );

    const buildOptions = useCallback(
        (overrides?: Partial<TooltipOptions>): TooltipOptions => ({ content, title, placement, timeout, maxWidth, className, id: tooltipId, ...overrides }),
        [content, title, placement, timeout, maxWidth, className, tooltipId],
    );

    const open = useCallback(
        (target: Element, delay: number) => {
            clearTimer(showTimerRef);
            if (delay <= 0) {
                showTooltip(target, buildOptions());
                return;
            }
            showTimerRef.current = window.setTimeout(() => {
                showTimerRef.current = null;
                if (target.isConnected) showTooltip(target, buildOptions());
            }, delay);
        },
        [buildOptions, clearTimer],
    );

    const handleMouseEnter = useCallback(
        (e: React.MouseEvent) => {
            if (!canHover()) return;
            open(e.currentTarget, showDelay);
        },
        [open, showDelay],
    );

    const handleMouseLeave = useCallback(() => {
        if (!canHover()) return;
        clearTimer(showTimerRef);
        hideTooltip({ timeout });
    }, [timeout, clearTimer]);

    const handleFocus = useCallback(
        (e: React.FocusEvent) => {
            if (e.target instanceof Element && e.target.matches(':focus-visible')) {
                open(e.currentTarget, 0);
            }
        },
        [open],
    );

    const handleBlur = useCallback(() => {
        clearTimer(showTimerRef);
        hideTooltip({ timeout: 0 });
    }, [clearTimer]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === 'Escape') {
                clearTimer(showTimerRef);
                hideTooltip({ timeout: 0 });
            }
        },
        [clearTimer],
    );

    const handlePointerDown = useCallback(
        (e: React.PointerEvent) => {
            if (e.pointerType === 'mouse') return;
            wasLongPressRef.current = false;
            const target = e.currentTarget;
            longPressTimerRef.current = window.setTimeout(() => {
                wasLongPressRef.current = true;
                showTooltip(target, buildOptions({ timeout: 2500 }));
            }, longPressMs);
        },
        [buildOptions, longPressMs],
    );

    const handlePointerEnd = useCallback(() => {
        clearTimer(longPressTimerRef);
        if (wasLongPressRef.current) {
            window.setTimeout(() => hideTooltip({ timeout: 0 }), 1500);
        }
    }, [clearTimer]);

    const handleClick = useCallback((e: React.MouseEvent) => {
        if (wasLongPressRef.current) {
            e.preventDefault();
            e.stopPropagation();
            wasLongPressRef.current = false;
        }
    }, []);

    const child = Children.only(children);
    if (!isValidElement(child)) return child;

    const childProps = (child as { props?: Record<string, unknown> }).props || {};
    const existingDescribedBy = typeof childProps['aria-describedby'] === 'string' ? (childProps['aria-describedby'] as string) : '';
    const mergedDescribedBy = existingDescribedBy && !existingDescribedBy.split(/\s+/).includes(tooltipId)
        ? `${existingDescribedBy} ${tooltipId}`
        : existingDescribedBy || tooltipId;

    const childOnMouseEnter = childProps.onMouseEnter as ((e: React.MouseEvent) => void) | undefined;
    const childOnMouseLeave = childProps.onMouseLeave as ((e: React.MouseEvent) => void) | undefined;
    const childOnFocus = childProps.onFocus as ((e: React.FocusEvent) => void) | undefined;
    const childOnBlur = childProps.onBlur as ((e: React.FocusEvent) => void) | undefined;
    const childOnKeyDown = childProps.onKeyDown as ((e: React.KeyboardEvent) => void) | undefined;
    const childOnPointerDown = childProps.onPointerDown as ((e: React.PointerEvent) => void) | undefined;
    const childOnPointerUp = childProps.onPointerUp as ((e: React.PointerEvent) => void) | undefined;
    const childOnPointerCancel = childProps.onPointerCancel as ((e: React.PointerEvent) => void) | undefined;
    const childOnPointerLeave = childProps.onPointerLeave as ((e: React.PointerEvent) => void) | undefined;
    const childOnClick = childProps.onClick as ((e: React.MouseEvent) => void) | undefined;

    return cloneElement(child as React.ReactElement<Record<string, unknown>>, {
        'aria-describedby': mergedDescribedBy,
        onMouseEnter: (e: React.MouseEvent) => {
            handleMouseEnter(e);
            childOnMouseEnter?.(e);
        },
        onMouseLeave: (e: React.MouseEvent) => {
            handleMouseLeave();
            childOnMouseLeave?.(e);
        },
        onFocus: (e: React.FocusEvent) => {
            handleFocus(e);
            childOnFocus?.(e);
        },
        onBlur: (e: React.FocusEvent) => {
            handleBlur();
            childOnBlur?.(e);
        },
        onKeyDown: (e: React.KeyboardEvent) => {
            handleKeyDown(e);
            childOnKeyDown?.(e);
        },
        onPointerDown: (e: React.PointerEvent) => {
            handlePointerDown(e);
            childOnPointerDown?.(e);
        },
        onPointerUp: (e: React.PointerEvent) => {
            handlePointerEnd();
            childOnPointerUp?.(e);
        },
        onPointerCancel: (e: React.PointerEvent) => {
            handlePointerEnd();
            childOnPointerCancel?.(e);
        },
        onPointerLeave: (e: React.PointerEvent) => {
            clearTimer(longPressTimerRef);
            childOnPointerLeave?.(e);
        },
        onClick: (e: React.MouseEvent) => {
            handleClick(e);
            if (!wasLongPressRef.current) {
                childOnClick?.(e);
            }
        },
    });
};

export default Tooltip;
