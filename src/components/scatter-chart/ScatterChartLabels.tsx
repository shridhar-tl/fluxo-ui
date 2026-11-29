import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './scatter-chart-colors';
import type { SeriesShape, ValueLabelShape } from './scatter-chart-layout';
import { translateStyle } from './scatter-chart-paths';

interface ScatterChartLabelsProps {
    labels: ValueLabelShape[];
    series: SeriesShape[];
    focusSeries: string | null;
}

const ScatterChartLabelsBase: React.FC<ScatterChartLabelsProps> = ({ labels, series, focusSeries }) => {
    const trends = series.filter((s) => s.trend?.label);
    if (!labels.length && !trends.length) return null;
    return (
        <g className="eui-scatter-chart-labels" aria-hidden="true">
            {labels.map((label) => (
                <text
                    key={label.id}
                    textAnchor="middle"
                    className={cn('eui-scatter-chart-value', { 'eui-scatter-chart-value-dim': focusSeries !== null && focusSeries !== label.seriesKey })}
                    style={translateStyle(label.x, label.y)}
                >
                    {label.text}
                </text>
            ))}
            {trends.map((s) => {
                const tone = toneProps(s.color);
                const label = s.trend?.label;
                if (!label) return null;
                return (
                    <text
                        key={`${s.id}-trend`}
                        textAnchor="end"
                        className={cn('eui-scatter-chart-trend-label', tone.className, { 'eui-scatter-chart-value-dim': focusSeries !== null && focusSeries !== s.key })}
                        style={{ ...tone.style, ...translateStyle(label.x, label.y) }}
                    >
                        {label.text}
                    </text>
                );
            })}
        </g>
    );
};

const ScatterChartLabels = memo(ScatterChartLabelsBase);

export { ScatterChartLabels };
