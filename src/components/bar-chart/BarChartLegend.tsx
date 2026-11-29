import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BarChartColor, BarChartSeriesType } from './bar-chart-types';

export interface BarChartLegendItem {
    key: string;
    label: string;
    color: BarChartColor;
    hidden: boolean;
    type: BarChartSeriesType;
}

interface BarChartLegendProps {
    items: BarChartLegendItem[];
    toggleable: boolean;
    label: string;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

const BarChartLegendBase: React.FC<BarChartLegendProps> = ({ items, toggleable, label, onToggle, onHighlight }) => (
    <ul className="eui-bar-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {items.map((item, index) => {
            const tone = toneProps(item.color);
            const content = (
                <>
                    <span className={cn('eui-bar-chart-swatch', tone.className, { 'eui-bar-chart-swatch-line': item.type === 'line' })} style={tone.style} aria-hidden="true" />
                    <span className="eui-bar-chart-legend-label">{item.label}</span>
                </>
            );
            const itemClass = cn('eui-bar-chart-legend-item', { 'eui-bar-chart-legend-item-hidden': item.hidden });
            const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
            const clear = onHighlight ? () => onHighlight(null) : undefined;
            return (
                <li key={`${item.key}-${index}`} className="eui-bar-chart-legend-entry">
                    {toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-bar-chart-legend-toggle')}
                            aria-pressed={!item.hidden}
                            onClick={() => onToggle(item.key)}
                            onPointerEnter={highlight}
                            onFocus={highlight}
                            onBlur={clear}
                        >
                            {content}
                        </button>
                    ) : (
                        <span className={itemClass} onPointerEnter={highlight}>
                            {content}
                        </span>
                    )}
                </li>
            );
        })}
    </ul>
);

const BarChartLegend = memo(BarChartLegendBase);

export { BarChartLegend };
