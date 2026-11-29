import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BarShape, ValueLabelShape } from './bar-chart-layout';
import { translateStyle } from './bar-chart-paths';

interface BarChartValuesProps {
    labels: ValueLabelShape[];
    vertical: boolean;
    highlightSeries: string | null;
}

const BarChartValuesBase: React.FC<BarChartValuesProps> = ({ labels, vertical, highlightSeries }) => (
    <g className="eui-bar-chart-values" aria-hidden="true">
        {labels.map((label) => {
            const tone = label.inside ? toneProps(label.color) : null;
            return (
                <text
                    key={label.id}
                    textAnchor={label.textAnchor}
                    dominantBaseline={vertical ? undefined : 'central'}
                    className={cn('eui-bar-chart-value', tone?.className, {
                        'eui-bar-chart-value-inside': label.inside,
                        'eui-bar-chart-value-dim': highlightSeries !== null && label.seriesKey !== null && label.seriesKey !== highlightSeries,
                    })}
                    style={{ ...tone?.style, ...translateStyle(label.x, label.y) }}
                >
                    {label.text}
                </text>
            );
        })}
    </g>
);

const BarChartValues = memo(BarChartValuesBase);

interface BarChartHitsProps {
    bars: BarShape[];
    onHoverBar: (index: number) => void;
    onSelectBar: (index: number) => void;
}

const BarChartHitsBase: React.FC<BarChartHitsProps> = ({ bars, onHoverBar, onSelectBar }) => {
    const order = bars.map((_, index) => index).sort((a, b) => (bars[a].kind === bars[b].kind ? a - b : bars[a].kind === 'bar' ? -1 : 1));
    return (
        <g className="eui-bar-chart-hits">
            {order.map((index) => {
                const bar = bars[index];
                return bar.hit.width > 0 && bar.hit.height > 0 ? (
                    <rect
                        key={`${bar.id}-h`}
                        className="eui-bar-chart-hit"
                        x={bar.hit.x}
                        y={bar.hit.y}
                        width={bar.hit.width}
                        height={bar.hit.height}
                        onPointerEnter={() => onHoverBar(index)}
                        onPointerDown={() => onHoverBar(index)}
                        onClick={() => onSelectBar(index)}
                    />
                ) : null;
            })}
        </g>
    );
};

const BarChartHits = memo(BarChartHitsBase);

export { BarChartHits, BarChartValues };
