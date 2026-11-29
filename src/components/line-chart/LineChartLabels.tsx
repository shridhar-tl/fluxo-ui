import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { EndLabelShape, ValueLabelShape } from './line-chart-layout';
import { translateStyle } from './line-chart-paths';

interface LineChartLabelsProps {
    labels: ValueLabelShape[];
    endLabels: EndLabelShape[];
    focusSeries: string | null;
}

const LineChartLabelsBase: React.FC<LineChartLabelsProps> = ({ labels, endLabels, focusSeries }) =>
    labels.length || endLabels.length ? (
        <g className="eui-line-chart-labels" aria-hidden="true">
            {labels.map((label) => (
                <text
                    key={label.id}
                    textAnchor={label.textAnchor}
                    className={cn('eui-line-chart-value', { 'eui-line-chart-value-dim': focusSeries !== null && focusSeries !== label.seriesKey })}
                    style={translateStyle(label.x, label.y)}
                >
                    {label.text}
                </text>
            ))}
            {endLabels.map((label) => {
                const tone = toneProps(label.color);
                return (
                    <text
                        key={label.id}
                        dominantBaseline="central"
                        className={cn('eui-line-chart-end-label', tone.className, { 'eui-line-chart-value-dim': focusSeries !== null && focusSeries !== label.seriesKey })}
                        style={{ ...tone.style, ...translateStyle(label.x, label.y) }}
                    >
                        {label.text !== label.full && <title>{label.full}</title>}
                        {label.text}
                    </text>
                );
            })}
        </g>
    ) : null;

const LineChartLabels = memo(LineChartLabelsBase);

export { LineChartLabels };
