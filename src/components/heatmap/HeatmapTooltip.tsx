import React, { useCallback, useRef } from 'react';

import { createPortal } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

interface HeatmapTooltipProps {
    anchor: HTMLElement | null;
    id: string;
    children: React.ReactNode;
}

const edgeGap = 8;
const belowClass = 'eui-heatmap-tooltip-below';

const HeatmapTooltip: React.FC<HeatmapTooltipProps> = ({ anchor, id, children }) => {
    const tooltipRef = useRef<HTMLDivElement>(null);

    const position = useCallback(() => {
        const tooltip = tooltipRef.current;
        if (!anchor || !tooltip || !anchor.isConnected) return;
        const rect = anchor.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const halfWidth = tooltip.offsetWidth / 2;
        const clampedX = Math.min(window.innerWidth - edgeGap - halfWidth, Math.max(edgeGap + halfWidth, centerX));
        const below = rect.top < tooltip.offsetHeight + 16;
        const top = below ? rect.bottom : rect.top;
        tooltip.style.top = `${top + window.scrollY}px`;
        tooltip.style.left = `${clampedX + window.scrollX}px`;
        tooltip.classList.toggle(belowClass, below);
        tooltip.style.visibility = 'visible';
    }, [anchor]);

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
        <div id={id} ref={tooltipRef} role="tooltip" className="eui-heatmap-tooltip" style={{ visibility: 'hidden' }}>
            {children}
        </div>,
        document.body,
    );
};

export { HeatmapTooltip };
