import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { LineChartColor, LineChartLineStyle } from './line-chart-types';

export interface LineChartLegendItem {
    key: string;
    label: string;
    color: LineChartColor;
    hidden: boolean;
    lineStyle: LineChartLineStyle;
    area: boolean;
}

interface LineChartLegendProps {
    items: LineChartLegendItem[];
    toggleable: boolean;
    label: string;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

export const LineChartSwatch: React.FC<{ color: LineChartColor; lineStyle: LineChartLineStyle; area: boolean }> = ({ color, lineStyle, area }) => {
    const tone = toneProps(color);
    return (
        <span
            className={cn('eui-line-chart-swatch', tone.className, {
                'eui-line-chart-swatch-dashed': lineStyle === 'dashed',
                'eui-line-chart-swatch-dotted': lineStyle === 'dotted',
                'eui-line-chart-swatch-area': area,
            })}
            style={tone.style}
            aria-hidden="true"
        />
    );
};

const LineChartLegendBase: React.FC<LineChartLegendProps> = ({ items, toggleable, label, onToggle, onHighlight }) => (
    <ul className="eui-line-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {items.map((item, index) => {
            const content = (
                <>
                    <LineChartSwatch color={item.color} lineStyle={item.lineStyle} area={item.area} />
                    <span className="eui-line-chart-legend-label">{item.label}</span>
                </>
            );
            const itemClass = cn('eui-line-chart-legend-item', { 'eui-line-chart-legend-item-hidden': item.hidden });
            const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
            const clear = onHighlight ? () => onHighlight(null) : undefined;
            return (
                <li key={`${item.key}-${index}`} className="eui-line-chart-legend-entry">
                    {toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-line-chart-legend-toggle')}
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

const LineChartLegend = memo(LineChartLegendBase);

export { LineChartLegend };
