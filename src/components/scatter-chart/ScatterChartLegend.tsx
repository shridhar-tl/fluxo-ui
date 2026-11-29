import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './scatter-chart-colors';
import { unitMarker } from './scatter-chart-paths';
import type { ScatterChartColor, ScatterChartMarkerShape } from './scatter-chart-types';

export interface ScatterChartLegendItem {
    key: string;
    label: string;
    color: ScatterChartColor;
    marker: ScatterChartMarkerShape;
    hidden: boolean;
}

export interface SizeLegendEntry {
    value: number;
    text: string;
    r: number;
}

export interface SizeLegend {
    label: string;
    entries: SizeLegendEntry[];
}

interface ScatterChartLegendProps {
    items: ScatterChartLegendItem[];
    showItems: boolean;
    toggleable: boolean;
    label: string;
    size: SizeLegend | null;
    onToggle: (key: string) => void;
    onHighlight: ((key: string | null) => void) | null;
}

const swatchSize = 12;

export const ScatterChartSwatch: React.FC<{ color: ScatterChartColor; marker: ScatterChartMarkerShape }> = ({ color, marker }) => {
    const tone = toneProps(color);
    return (
        <svg
            className={cn('eui-scatter-chart-swatch', tone.className)}
            style={tone.style}
            width={swatchSize}
            height={swatchSize}
            viewBox="-1.3 -1.3 2.6 2.6"
            aria-hidden="true"
            focusable="false"
        >
            <path d={unitMarker(marker)} />
        </svg>
    );
};

const ScatterChartSizeLegend: React.FC<{ size: SizeLegend }> = ({ size }) => {
    const largest = size.entries.reduce((acc, entry) => Math.max(acc, entry.r), 0);
    const diameter = Math.ceil(largest * 2 + 2);
    return (
        <li className="eui-scatter-chart-legend-entry eui-scatter-chart-size-legend">
            <span className="eui-scatter-chart-size-legend-title">{size.label}</span>
            <svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} aria-hidden="true" focusable="false">
                {size.entries.map((entry) => (
                    <circle key={entry.value} className="eui-scatter-chart-size-circle" cx={largest + 1} cy={diameter - 1 - entry.r} r={entry.r} />
                ))}
            </svg>
            <span className="eui-scatter-chart-size-legend-values">{size.entries.map((entry) => entry.text).join(' · ')}</span>
        </li>
    );
};

const ScatterChartLegendBase: React.FC<ScatterChartLegendProps> = ({ items, showItems, toggleable, label, size, onToggle, onHighlight }) => (
    <ul className="eui-scatter-chart-legend" aria-label={label} onPointerLeave={onHighlight ? () => onHighlight(null) : undefined}>
        {showItems &&
            items.map((item, index) => {
                const content = (
                    <>
                        <ScatterChartSwatch color={item.color} marker={item.marker} />
                        <span className="eui-scatter-chart-legend-label">{item.label}</span>
                    </>
                );
                const itemClass = cn('eui-scatter-chart-legend-item', { 'eui-scatter-chart-legend-item-hidden': item.hidden });
                const highlight = onHighlight && !item.hidden ? () => onHighlight(item.key) : undefined;
                const clear = onHighlight ? () => onHighlight(null) : undefined;
                return (
                    <li key={`${item.key}-${index}`} className="eui-scatter-chart-legend-entry">
                        {toggleable ? (
                            <button
                                type="button"
                                className={cn(itemClass, 'eui-scatter-chart-legend-toggle')}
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
        {size && size.entries.length > 0 && <ScatterChartSizeLegend size={size} />}
    </ul>
);

const ScatterChartLegend = memo(ScatterChartLegendBase);

export { ScatterChartLegend };
