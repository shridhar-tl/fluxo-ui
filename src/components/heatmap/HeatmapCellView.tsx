import React, { memo } from 'react';

import cn from 'classnames';

export interface CellDisplay {
    background: string;
    ink: string;
    empty: boolean;
    level: number;
    bubble: number;
    ariaLabel: string;
    content: React.ReactNode;
    className?: string;
    delay: number;
}

interface HeatmapCellViewProps {
    row: number;
    column: number;
    display: CellDisplay | null;
    bubbleStyle: boolean;
    focusable: boolean;
    active: boolean;
    cross: boolean;
    dim: boolean;
    selected: boolean | undefined;
    today: boolean;
    describedBy?: string;
}

type CellStyle = React.CSSProperties & Record<`--${string}`, string>;

const HeatmapCellViewInner = ({ row, column, display, bubbleStyle, focusable, active, cross, dim, selected, today, describedBy }: HeatmapCellViewProps) => {
    if (!display) return <div role="gridcell" className="eui-heatmap-cell eui-heatmap-cell-void" aria-hidden="true" />;

    const style: CellStyle = {
        '--eui-heatmap-delay': `${display.delay}ms`,
        '--eui-heatmap-ink': display.ink,
    };
    if (bubbleStyle) style['--eui-heatmap-bubble-scale'] = String(display.bubble);
    else if (!display.empty) style.backgroundColor = display.background;

    return (
        <div
            role="gridcell"
            data-heatmap-cell=""
            data-r={row}
            data-c={column}
            tabIndex={focusable ? 0 : -1}
            aria-label={display.ariaLabel}
            aria-selected={selected}
            aria-describedby={describedBy}
            className={cn(
                'eui-heatmap-cell',
                {
                    'eui-heatmap-cell-empty': display.empty,
                    'eui-heatmap-cell-active': active,
                    'eui-heatmap-cell-cross': cross,
                    'eui-heatmap-cell-dim': dim,
                    'eui-heatmap-cell-selected': selected,
                    'eui-heatmap-cell-today': today,
                },
                display.className,
            )}
            style={style}
        >
            {bubbleStyle && !display.empty && <span className="eui-heatmap-bubble" style={{ backgroundColor: display.background }} aria-hidden="true" />}
            {display.content !== null && display.content !== undefined && (
                <span className="eui-heatmap-cell-content" aria-hidden="true">
                    {display.content}
                </span>
            )}
        </div>
    );
};

const HeatmapCellView = memo(HeatmapCellViewInner);

export { HeatmapCellView };
