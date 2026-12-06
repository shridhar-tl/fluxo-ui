import React, { useEffect, useRef, useState } from 'react';

import cn from 'classnames';

import { dragIgnoreAttr } from '../drag-drop/core/ignoreZone';
import '../eui-base.scss';
import './column-resizer.scss';

export interface ColumnResizerProps {
    label: string;
    minWidth?: number;
    maxWidth?: number;
    keyboardStep?: number;
    onResize?: (width: number) => void;
    onResizeEnd: (width: number) => void;
    onReset?: () => void;
    className?: string;
}

interface DragState {
    startX: number;
    startWidth: number;
    width: number;
    frame: number;
    emitted: boolean;
}

const dragIgnoreProps = { [dragIgnoreAttr]: '' };

const measure = (element: HTMLElement): number => element.parentElement?.getBoundingClientRect().width ?? 0;

export function ColumnResizer({
    label,
    minWidth = 48,
    maxWidth = Infinity,
    keyboardStep = 10,
    onResize,
    onResizeEnd,
    onReset,
    className,
}: ColumnResizerProps) {
    const dragRef = useRef<DragState | null>(null);
    const [current, setCurrent] = useState<number | null>(null);

    useEffect(
        () => () => {
            if (dragRef.current?.frame) cancelAnimationFrame(dragRef.current.frame);
        },
        [],
    );

    const clamp = (value: number) => Math.round(Math.min(Math.max(value, minWidth), maxWidth));

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        const startWidth = measure(event.currentTarget);
        dragRef.current = { startX: event.clientX, startWidth, width: clamp(startWidth), frame: 0, emitted: false };
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag) return;
        drag.width = clamp(drag.startWidth + event.clientX - drag.startX);
        if (drag.frame) return;
        drag.frame = requestAnimationFrame(() => {
            const active = dragRef.current;
            if (!active) return;
            active.frame = 0;
            active.emitted = true;
            onResize?.(active.width);
            setCurrent(active.width);
        });
    };

    const finish = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag) return;
        if (drag.frame) cancelAnimationFrame(drag.frame);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        dragRef.current = null;
        setCurrent(drag.width);
        if (!drag.emitted && drag.width === Math.round(drag.startWidth)) return;
        onResize?.(drag.width);
        onResizeEnd(drag.width);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        event.stopPropagation();
        const step = (event.shiftKey ? keyboardStep * 5 : keyboardStep) * (event.key === 'ArrowLeft' ? -1 : 1);
        const next = clamp(measure(event.currentTarget) + step);
        onResize?.(next);
        onResizeEnd(next);
        setCurrent(next);
    };

    const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!onReset) return;
        event.preventDefault();
        event.stopPropagation();
        setCurrent(null);
        onReset();
    };

    return (
        <div
            role="separator"
            aria-orientation="vertical"
            aria-label={label}
            aria-valuenow={current ?? undefined}
            aria-valuemin={minWidth}
            aria-valuemax={Number.isFinite(maxWidth) ? maxWidth : undefined}
            tabIndex={0}
            className={cn('eui-column-resizer', className)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finish}
            onPointerCancel={finish}
            onKeyDown={handleKeyDown}
            onDoubleClick={handleDoubleClick}
            onClick={(event) => event.stopPropagation()}
            onDragStart={(event) => {
                event.preventDefault();
                event.stopPropagation();
            }}
            {...dragIgnoreProps}
        />
    );
}
