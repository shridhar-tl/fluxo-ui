import React, { useCallback, useRef } from 'react';

import { createPortal } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

export interface TooltipPointer {
    x: number;
    y: number;
}

interface DonutChartTooltipProps {
    svg: SVGSVGElement | null;
    anchor: { x: number; y: number } | null;
    pointerRef: React.MutableRefObject<TooltipPointer | null>;
    repositionRef: React.MutableRefObject<(() => void) | null>;
    id: string;
    children: React.ReactNode;
}

const edgeGap = 8;
const pointerGap = 14;
const belowClass = 'eui-donut-chart-tooltip-below';
const pointerClass = 'eui-donut-chart-tooltip-pointer';

const DonutChartTooltip: React.FC<DonutChartTooltipProps> = ({ svg, anchor, pointerRef, repositionRef, id, children }) => {
    const tooltipRef = useRef<HTMLDivElement>(null);

    const position = useCallback(() => {
        const tooltip = tooltipRef.current;
        if (!svg || !anchor || !tooltip) return;
        const rect = svg.getBoundingClientRect();
        const pointer = pointerRef.current;
        const viewportX = pointer ? pointer.x : rect.left + anchor.x;
        const viewportY = pointer ? pointer.y : rect.top + anchor.y;
        const halfWidth = tooltip.offsetWidth / 2;
        const clampedX = Math.min(window.innerWidth - edgeGap - halfWidth, Math.max(edgeGap + halfWidth, viewportX));
        tooltip.style.top = `${viewportY + window.scrollY}px`;
        tooltip.style.left = `${clampedX + window.scrollX}px`;
        tooltip.classList.toggle(pointerClass, Boolean(pointer));
        tooltip.classList.toggle(belowClass, viewportY < tooltip.offsetHeight + (pointer ? pointerGap : 0) + 16);
        tooltip.style.visibility = 'visible';
    }, [svg, anchor, pointerRef]);

    useIsomorphicLayoutEffect(() => {
        repositionRef.current = position;
        return () => {
            repositionRef.current = null;
        };
    }, [position, repositionRef]);

    useIsomorphicLayoutEffect(() => {
        if (!anchor) return;
        window.addEventListener('scroll', position, { capture: true, passive: true });
        window.addEventListener('resize', position);
        return () => {
            window.removeEventListener('scroll', position, { capture: true });
            window.removeEventListener('resize', position);
        };
    }, [anchor, position]);

    useIsomorphicLayoutEffect(() => {
        position();
    }, [position, children]);

    if (!anchor || typeof document === 'undefined') return null;

    return createPortal(
        <div id={id} ref={tooltipRef} role="tooltip" className="eui-donut-chart-tooltip" style={{ visibility: 'hidden' }}>
            {children}
        </div>,
        document.body,
    );
};

export { DonutChartTooltip };
