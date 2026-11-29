import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './polar-area-chart-colors';
import type { PolarAreaChartColor } from './polar-area-chart-types';

export interface PolarAreaChartLegendItem {
    key: string;
    label: string;
    color: PolarAreaChartColor;
    hidden: boolean;
    valueText: string;
}

interface PolarAreaChartLegendProps {
    items: PolarAreaChartLegendItem[];
    toggleable: boolean;
    label: string;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

export const PolarAreaChartSwatch: React.FC<{ color: PolarAreaChartColor }> = ({ color }) => {
    const tone = toneProps(color);
    return <span className={cn('eui-polar-area-chart-swatch', tone.className)} style={tone.style} aria-hidden="true" />;
};

const PolarAreaChartLegendBase: React.FC<PolarAreaChartLegendProps> = ({ items, toggleable, label, onToggle, onHighlight }) => (
    <ul className="eui-polar-area-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {items.map((item) => {
            const content = (
                <>
                    <PolarAreaChartSwatch color={item.color} />
                    <span className="eui-polar-area-chart-legend-label">{item.label}</span>
                    {item.valueText && <span className="eui-polar-area-chart-legend-value">{item.valueText}</span>}
                </>
            );
            const itemClass = cn('eui-polar-area-chart-legend-item', { 'eui-polar-area-chart-legend-item-hidden': item.hidden });
            const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
            const clear = onHighlight ? () => onHighlight(null) : undefined;
            return (
                <li key={item.key} className="eui-polar-area-chart-legend-entry">
                    {toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-polar-area-chart-legend-toggle')}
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

const PolarAreaChartLegend = memo(PolarAreaChartLegendBase);

export { PolarAreaChartLegend };
