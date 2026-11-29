import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './radar-chart-colors';
import type { RadarChartColor, RadarChartLineStyle } from './radar-chart-types';

export interface RadarChartLegendItem {
    key: string;
    label: string;
    color: RadarChartColor;
    hidden: boolean;
    lineStyle: RadarChartLineStyle;
    fill: boolean;
}

interface RadarChartLegendProps {
    items: RadarChartLegendItem[];
    toggleable: boolean;
    label: string;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

export const RadarChartSwatch: React.FC<{ color: RadarChartColor; lineStyle: RadarChartLineStyle; fill: boolean }> = ({ color, lineStyle, fill }) => {
    const tone = toneProps(color);
    return (
        <span
            className={cn('eui-radar-chart-swatch', tone.className, {
                'eui-radar-chart-swatch-filled': fill,
                'eui-radar-chart-swatch-dashed': lineStyle === 'dashed',
                'eui-radar-chart-swatch-dotted': lineStyle === 'dotted',
            })}
            style={tone.style}
            aria-hidden="true"
        />
    );
};

const RadarChartLegendBase: React.FC<RadarChartLegendProps> = ({ items, toggleable, label, onToggle, onHighlight }) => (
    <ul className="eui-radar-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {items.map((item, index) => {
            const content = (
                <>
                    <RadarChartSwatch color={item.color} lineStyle={item.lineStyle} fill={item.fill} />
                    <span className="eui-radar-chart-legend-label">{item.label}</span>
                </>
            );
            const itemClass = cn('eui-radar-chart-legend-item', { 'eui-radar-chart-legend-item-hidden': item.hidden });
            const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
            const clear = onHighlight ? () => onHighlight(null) : undefined;
            return (
                <li key={`${item.key}-${index}`} className="eui-radar-chart-legend-entry">
                    {toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-radar-chart-legend-toggle')}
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

const RadarChartLegend = memo(RadarChartLegendBase);

export { RadarChartLegend };
