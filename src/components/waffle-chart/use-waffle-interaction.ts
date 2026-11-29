import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { WaffleLayout } from './waffle-layout';
import type { WaffleSegmentInfo } from './waffle-types';

interface ActiveState {
    index: number;
    cell: number | null;
}

interface WaffleInteractionOptions {
    layout: WaffleLayout;
    navigable: number[];
    enabled: boolean;
    cellSize: number;
    gap: number;
    rootRef: React.RefObject<HTMLDivElement | null>;
    infoFor: (index: number) => WaffleSegmentInfo | null;
    onSegmentHover?: (segment: WaffleSegmentInfo | null) => void;
    onSegmentClick?: (segment: WaffleSegmentInfo) => void;
}

export interface WaffleInteraction {
    activeIndex: number | null;
    activeInfo: WaffleSegmentInfo | null;
    anchor: { x: number; y: number } | null;
    handlePointerMove: (event: React.PointerEvent<SVGSVGElement>) => void;
    handlePointerLeave: (event: React.PointerEvent<SVGSVGElement>) => void;
    handleClick: () => void;
    handleKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
    handleFocus: (event: React.FocusEvent<HTMLDivElement>) => void;
    handleBlur: (event: React.FocusEvent<HTMLDivElement>) => void;
    handleLegendHover: (index: number | null) => void;
}

export const useWaffleInteraction = ({
    layout,
    navigable,
    enabled,
    cellSize,
    gap,
    rootRef,
    infoFor,
    onSegmentHover,
    onSegmentClick,
}: WaffleInteractionOptions): WaffleInteraction => {
    const [active, setActive] = useState<ActiveState | null>(null);
    const activeRef = useRef<ActiveState | null>(null);

    const updateActive = useCallback(
        (next: ActiveState | null) => {
            const previous = activeRef.current;
            if (previous?.index === next?.index && previous?.cell === next?.cell) return;
            activeRef.current = next;
            setActive(next);
            if (previous?.index !== next?.index) onSegmentHover?.(next ? infoFor(next.index) : null);
        },
        [onSegmentHover, infoFor],
    );

    useEffect(() => {
        const current = activeRef.current;
        if (current && (!enabled || !navigable.includes(current.index))) updateActive(null);
    }, [navigable, enabled, updateActive]);

    useEffect(() => {
        if (!active) return;
        const onPointerDown = (event: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) updateActive(null);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') updateActive(null);
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [active, rootRef, updateActive]);

    const handlePointerMove = useCallback(
        (event: React.PointerEvent<SVGSVGElement>) => {
            const target = (event.target as Element).closest?.('[data-cell]');
            if (!target) return;
            const order = Number(target.getAttribute('data-cell'));
            const cell = layout.cells[order];
            if (cell) updateActive({ index: cell.segment, cell: order });
        },
        [layout.cells, updateActive],
    );

    const handlePointerLeave = useCallback(
        (event: React.PointerEvent<SVGSVGElement>) => {
            if (event.pointerType === 'mouse') updateActive(null);
        },
        [updateActive],
    );

    const handleClick = useCallback(() => {
        const current = activeRef.current;
        if (!current || !onSegmentClick) return;
        const info = infoFor(current.index);
        if (info) onSegmentClick(info);
    }, [onSegmentClick, infoFor]);

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!enabled) return;
            const current = activeRef.current;
            const position = current ? navigable.indexOf(current.index) : -1;
            let next: number;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = navigable[Math.min(navigable.length - 1, position + 1)];
            else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = navigable[Math.max(0, position - 1)];
            else if (event.key === 'Home') next = navigable[0];
            else if (event.key === 'End') next = navigable[navigable.length - 1];
            else if (event.key === 'Escape') {
                if (!current) return;
                event.preventDefault();
                updateActive(null);
                return;
            } else if ((event.key === 'Enter' || event.key === ' ') && current) {
                event.preventDefault();
                handleClick();
                return;
            } else return;
            event.preventDefault();
            updateActive({ index: next, cell: null });
        },
        [enabled, navigable, updateActive, handleClick],
    );

    const handleFocus = useCallback(
        (event: React.FocusEvent<HTMLDivElement>) => {
            if (enabled && event.target === event.currentTarget && !activeRef.current) updateActive({ index: navigable[0], cell: null });
        },
        [enabled, navigable, updateActive],
    );

    const handleBlur = useCallback(
        (event: React.FocusEvent<HTMLDivElement>) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) updateActive(null);
        },
        [updateActive],
    );

    const handleLegendHover = useCallback(
        (index: number | null) => {
            if (!enabled) return;
            if (index === null || !navigable.includes(index)) {
                if (activeRef.current?.cell === null) updateActive(null);
                return;
            }
            updateActive({ index, cell: null });
        },
        [enabled, navigable, updateActive],
    );

    const anchor = useMemo(() => {
        if (!active) return null;
        const pitch = cellSize + gap;
        const cell = active.cell !== null ? layout.cells[active.cell] : layout.cells.find((candidate) => candidate.segment === active.index);
        if (!cell) return { x: (layout.columns * cellSize + (layout.columns - 1) * gap) / 2, y: 0 };
        return { x: cell.col * pitch + cellSize / 2, y: cell.row * pitch };
    }, [active, layout, cellSize, gap]);

    return {
        activeIndex: active?.index ?? null,
        activeInfo: active ? infoFor(active.index) : null,
        anchor,
        handlePointerMove,
        handlePointerLeave,
        handleClick,
        handleKeyDown,
        handleFocus,
        handleBlur,
        handleLegendHover,
    };
};
