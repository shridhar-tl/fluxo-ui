import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './donut-chart-colors';
import type { DonutChartColor } from './donut-chart-types';

export interface DonutChartLegendItem {
    key: string;
    label: string;
    color: DonutChartColor;
    hidden: boolean;
    valueText: string;
    percentText: string;
}

interface DonutChartLegendProps {
    items: DonutChartLegendItem[];
    toggleable: boolean;
    label: string;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

export const DonutChartSwatch: React.FC<{ color: DonutChartColor; shade?: number | null }> = ({ color, shade = null }) => {
    const tone = toneProps(color);
    const style = shade !== null ? ({ ...tone.style, '--eui-donut-chart-mix': `${shade}%` } as React.CSSProperties) : tone.style;
    return <span className={cn('eui-donut-chart-swatch', tone.className, { 'eui-donut-chart-swatch-shade': shade !== null })} style={style} aria-hidden="true" />;
};

const DonutChartLegendBase: React.FC<DonutChartLegendProps> = ({ items, toggleable, label, onToggle, onHighlight }) => (
    <ul className="eui-donut-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {items.map((item) => {
            const content = (
                <>
                    <DonutChartSwatch color={item.color} />
                    <span className="eui-donut-chart-legend-label">{item.label}</span>
                    {(item.valueText || item.percentText) && (
                        <span className="eui-donut-chart-legend-value">
                            {item.valueText}
                            {item.valueText && item.percentText && <span className="eui-donut-chart-legend-percent">{item.percentText}</span>}
                            {!item.valueText && item.percentText}
                        </span>
                    )}
                </>
            );
            const itemClass = cn('eui-donut-chart-legend-item', { 'eui-donut-chart-legend-item-hidden': item.hidden });
            const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
            const clear = onHighlight ? () => onHighlight(null) : undefined;
            return (
                <li key={item.key} className="eui-donut-chart-legend-entry">
                    {toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-donut-chart-legend-toggle')}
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

const DonutChartLegend = memo(DonutChartLegendBase);

export { DonutChartLegend };
