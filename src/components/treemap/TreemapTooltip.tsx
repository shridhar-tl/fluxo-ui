import React, { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef } from 'react';

import { createPortal } from 'react-dom';

export interface TreemapTooltipAnchor {
    element: HTMLElement;
    offsetX: number | null;
    offsetY: number | null;
}

export interface TreemapTooltipHandle {
    reposition: () => void;
}

interface TreemapTooltipProps {
    id: string;
    anchorRef: React.RefObject<TreemapTooltipAnchor | null>;
    open: boolean;
    children: React.ReactNode;
}

const edgeGap = 8;
const pointerGap = 14;

const TreemapTooltip = forwardRef<TreemapTooltipHandle, TreemapTooltipProps>(({ id, anchorRef, open, children }, ref) => {
    const tooltipRef = useRef<HTMLDivElement>(null);

    const reposition = useCallback(() => {
        const tooltip = tooltipRef.current;
        const anchor = anchorRef.current;
        if (!tooltip || !anchor || !anchor.element.isConnected) return;
        const rect = anchor.element.getBoundingClientRect();
        const pointer = anchor.offsetX !== null && anchor.offsetY !== null;
        const targetX = pointer ? rect.left + (anchor.offsetX as number) : rect.left + rect.width / 2;
        const targetTop = pointer ? rect.top + (anchor.offsetY as number) - pointerGap : rect.top - edgeGap;
        const targetBottom = pointer ? rect.top + (anchor.offsetY as number) + pointerGap : rect.bottom + edgeGap;
        const width = tooltip.offsetWidth;
        const height = tooltip.offsetHeight;
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const left = Math.min(viewportWidth - edgeGap - width, Math.max(edgeGap, targetX - width / 2));
        const fitsAbove = targetTop - height >= edgeGap;
        const top = fitsAbove ? targetTop - height : Math.min(window.innerHeight - edgeGap - height, targetBottom);
        tooltip.style.left = `${left + window.scrollX}px`;
        tooltip.style.top = `${Math.max(edgeGap, top) + window.scrollY}px`;
        tooltip.style.visibility = 'visible';
    }, [anchorRef]);

    useImperativeHandle(ref, () => ({ reposition }), [reposition]);

    useLayoutEffect(() => {
        if (!open) return;
        reposition();
        window.addEventListener('scroll', reposition, { capture: true, passive: true });
        window.addEventListener('resize', reposition);
        return () => {
            window.removeEventListener('scroll', reposition, { capture: true });
            window.removeEventListener('resize', reposition);
        };
    }, [open, reposition, children]);

    if (!open || typeof document === 'undefined') return null;

    return createPortal(
        <div id={id} ref={tooltipRef} role="tooltip" className="eui-treemap-tooltip" style={{ visibility: 'hidden' }}>
            {children}
        </div>,
        document.body,
    );
});

TreemapTooltip.displayName = 'TreemapTooltip';

export { TreemapTooltip };
