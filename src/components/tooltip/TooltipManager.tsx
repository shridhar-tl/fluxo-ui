import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { PlacementCorners } from '../../types';
import { registerTooltipHandlers, TooltipData, TooltipOptions, unregisterTooltipHandlers } from './tooltip-api';
import { computeTooltipPosition } from './utils';
import '../eui-base.scss';
import './tooltip.scss';

interface TooltipLayout {
    top: number;
    left: number;
    placement: PlacementCorners;
    arrowOffset: number;
}

interface TooltipState {
    visible: boolean;
    options: TooltipOptions;
    target: Element | null;
    layout: TooltipLayout | null;
}

const hiddenState: TooltipState = { visible: false, options: {}, target: null, layout: null };

function TooltipProvider() {
    const [state, setState] = useState<TooltipState>(hiddenState);
    const hideTimer = useRef<number | null>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const hoverRef = useRef(false);
    const targetRef = useRef<Element | null>(null);

    const clearHideTimer = () => {
        if (hideTimer.current) {
            window.clearTimeout(hideTimer.current);
            hideTimer.current = null;
        }
    };

    const isTargetActive = () => {
        const target = targetRef.current;
        if (!target) return false;
        if (target.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return true;
        return target.matches(':hover');
    };

    const performHide = () => {
        targetRef.current = null;
        hoverRef.current = false;
        setState((s) => (s.visible ? { ...s, visible: false } : s));
    };

    const scheduleHide = (timeout: number) => {
        clearHideTimer();
        if (timeout === 0) {
            performHide();
            return;
        }
        hideTimer.current = window.setTimeout(() => {
            if (!hoverRef.current && !isTargetActive()) performHide();
        }, timeout);
    };

    const onShow = ({ target, options }: TooltipData) => {
        clearHideTimer();
        targetRef.current = target;
        setState({ visible: true, options: { timeout: 1500, placement: 'auto', ...options }, target, layout: null });
    };

    const onHideById = (id: string) => {
        setState((s) => {
            if (!s.visible || s.options.id !== id) return s;
            clearHideTimer();
            targetRef.current = null;
            return { ...s, visible: false };
        });
    };

    useEffect(() => {
        registerTooltipHandlers(onShow, scheduleHide, onHideById);
        const handleClick = (e: MouseEvent) => {
            if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
                clearHideTimer();
                performHide();
            }
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                clearHideTimer();
                performHide();
            }
        };
        document.addEventListener('click', handleClick);
        document.addEventListener('keydown', handleKeyDown, true);
        return () => {
            unregisterTooltipHandlers(onShow, scheduleHide);
            document.removeEventListener('click', handleClick);
            document.removeEventListener('keydown', handleKeyDown, true);
            clearHideTimer();
        };
    }, []);

    useIsomorphicLayoutEffect(() => {
        if (!state.visible || !state.target) return;
        const target = state.target;
        const place = () => {
            const tooltip = tooltipRef.current;
            if (!tooltip) return;
            if (!target.isConnected) {
                performHide();
                return;
            }
            const { top, left, placement, arrowOffset } = computeTooltipPosition(
                target.getBoundingClientRect(),
                tooltip.getBoundingClientRect(),
                state.options.placement,
            );
            setState((s) =>
                s.target === target ? { ...s, layout: { top: top + window.scrollY, left: left + window.scrollX, placement, arrowOffset } } : s,
            );
        };
        place();
        window.addEventListener('scroll', place, true);
        window.addEventListener('resize', place);
        return () => {
            window.removeEventListener('scroll', place, true);
            window.removeEventListener('resize', place);
        };
    }, [state.visible, state.target, state.options]);

    if (!state.visible || typeof document === 'undefined') return null;

    const { options, layout } = state;
    const side = layout?.placement.startsWith('top') ? 'top' : 'bottom';

    return createPortal(
        <div
            ref={tooltipRef}
            id={options.id}
            role="tooltip"
            className={classNames('eui-tooltip', `eui-tooltip-${side}`, { 'eui-tooltip-visible': layout, 'eui-tooltip-titled': options.title }, options.className)}
            style={
                {
                    top: layout ? layout.top : -9999,
                    left: layout ? layout.left : -9999,
                    maxWidth: options.maxWidth,
                    '--eui-tooltip-arrow-x': layout ? `${layout.arrowOffset}px` : undefined,
                } as React.CSSProperties
            }
            onMouseEnter={() => {
                hoverRef.current = true;
                clearHideTimer();
            }}
            onMouseLeave={() => {
                hoverRef.current = false;
                scheduleHide(options.timeout ?? 1500);
            }}
        >
            {options.title && <div className="eui-tooltip-title">{options.title}</div>}
            <div className="eui-tooltip-body">{options.content}</div>
        </div>,
        document.body,
    );
}

export default TooltipProvider;
