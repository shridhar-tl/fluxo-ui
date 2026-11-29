import React from 'react';
import { PlacementCorners } from '../../types';
import { warnManagerMissing } from '../../utils/warn-manager-missing';

export interface TooltipOptions {
    timeout?: number;
    content?: React.ReactNode | string;
    title?: React.ReactNode;
    placement?: PlacementCorners;
    maxWidth?: string;
    className?: string;
    id?: string;
}

export interface TooltipData {
    target: Element;
    options: TooltipOptions;
}

export type TooltipAnchor = React.SyntheticEvent | Element;

let showTooltipHandler: ((data: TooltipData) => void) | null = null;
let hideTooltipHandler: ((timeout: number) => void) | null = null;
let hideTooltipByIdHandler: ((id: string) => void) | null = null;

export function registerTooltipHandlers(
    show: (data: TooltipData) => void,
    hide: (timeout: number) => void,
    hideById?: (id: string) => void,
) {
    showTooltipHandler = show;
    hideTooltipHandler = hide;
    hideTooltipByIdHandler = hideById ?? null;
}

export function unregisterTooltipHandlers(show: (data: TooltipData) => void, hide: (timeout: number) => void) {
    if (showTooltipHandler === show) showTooltipHandler = null;
    if (hideTooltipHandler === hide) hideTooltipHandler = null;
    hideTooltipByIdHandler = null;
}

const resolveTarget = (anchor: TooltipAnchor): Element | null =>
    anchor instanceof Element ? anchor : anchor.currentTarget instanceof Element ? anchor.currentTarget : null;

export function showTooltip(anchor: TooltipAnchor, opt: TooltipOptions | React.ReactNode | string) {
    if (!showTooltipHandler) {
        warnManagerMissing('TooltipManager', 'showTooltip', '<TooltipManager /> from fluxo-ui');
        return;
    }
    const target = resolveTarget(anchor);
    if (!target) return;
    const isOptions = typeof opt === 'object' && opt !== null && !Array.isArray(opt) && !React.isValidElement(opt);
    const options: TooltipOptions = isOptions ? (opt as TooltipOptions) : { content: opt as React.ReactNode };
    showTooltipHandler({ target, options });
}

export function hideTooltip(params: { timeout?: number } = {}) {
    const timeout = params.timeout ?? 1500;
    if (hideTooltipHandler) {
        hideTooltipHandler(timeout);
    }
}

export function hideTooltipById(id: string) {
    hideTooltipByIdHandler?.(id);
}
