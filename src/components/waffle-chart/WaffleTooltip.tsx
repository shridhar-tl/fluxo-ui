import React, { useCallback, useRef } from 'react';

import { createPortal } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

interface WaffleTooltipProps {
    svg: SVGSVGElement | null;
    anchor: { x: number; y: number } | null;
    viewWidth: number;
    id: string;
    children: React.ReactNode;
}

const edgeGap = 8;
const belowClass = 'eui-waffle-tooltip-below';

const WaffleTooltip: React.FC<WaffleTooltipProps> = ({ svg, anchor, viewWidth, id, children }) => {
    const tooltipRef = useRef<HTMLDivElement>(null);

    const position = useCallback(() => {
        const tooltip = tooltipRef.current;
        if (!svg || !anchor || !tooltip) return;
        const rect = svg.getBoundingClientRect();
        const scale = viewWidth > 0 && rect.width > 0 ? rect.width / viewWidth : 1;
        const viewportX = rect.left + anchor.x * scale;
        const viewportY = rect.top + anchor.y * scale;
        const halfWidth = tooltip.offsetWidth / 2;
        const clampedX = Math.min(window.innerWidth - edgeGap - halfWidth, Math.max(edgeGap + halfWidth, viewportX));
        tooltip.style.top = `${viewportY + window.scrollY}px`;
        tooltip.style.left = `${clampedX + window.scrollX}px`;
        tooltip.classList.toggle(belowClass, viewportY < tooltip.offsetHeight + 16);
        tooltip.style.visibility = 'visible';
    }, [svg, anchor, viewWidth]);

    useIsomorphicLayoutEffect(() => {
        if (!anchor) return;
        position();
        window.addEventListener('scroll', position, { capture: true, passive: true });
        window.addEventListener('resize', position);
        return () => {
            window.removeEventListener('scroll', position, { capture: true });
            window.removeEventListener('resize', position);
        };
    }, [anchor, position, children]);

    if (!anchor || typeof document === 'undefined') return null;

    return createPortal(
        <div id={id} ref={tooltipRef} role="tooltip" className="eui-waffle-tooltip" style={{ visibility: 'hidden' }}>
            {children}
        </div>,
        document.body,
    );
};

export { WaffleTooltip };
