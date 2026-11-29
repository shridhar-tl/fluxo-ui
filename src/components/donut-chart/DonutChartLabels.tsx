import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './donut-chart-colors';
import type { Point } from './donut-chart-geometry';
import type { DonutLabel } from './donut-chart-layout';

interface DonutChartLabelsProps {
    labels: DonutLabel[];
    offsets: Map<string, Point>;
    related: Set<string> | null;
}

const DonutChartLabelsBase: React.FC<DonutChartLabelsProps> = ({ labels, offsets, related }) => (
    <g className="eui-donut-chart-labels">
        {labels.map((label) => {
            const dim = related !== null && !related.has(label.key);
            if (label.kind === 'outside') {
                return (
                    <g key={label.key} className={cn('eui-donut-chart-outside', { 'eui-donut-chart-label-dim': dim })}>
                        {label.leader && <path className="eui-donut-chart-leader" d={label.leader} />}
                        <text className="eui-donut-chart-label eui-donut-chart-label-outside" x={label.x} y={label.y} textAnchor={label.anchor} dominantBaseline="central">
                            {label.text}
                        </text>
                    </g>
                );
            }
            const tone = toneProps(label.color);
            const offset = offsets.get(label.key);
            return (
                <text
                    key={label.key}
                    className={cn('eui-donut-chart-label', 'eui-donut-chart-label-inside', tone.className, {
                        'eui-donut-chart-label-shade': label.shade !== null,
                        'eui-donut-chart-label-dim': dim,
                    })}
                    style={{ ...tone.style, transform: offset ? `translate(${offset.x}px, ${offset.y}px)` : undefined }}
                    x={label.x}
                    y={label.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                >
                    {label.text}
                </text>
            );
        })}
    </g>
);

const DonutChartLabels = memo(DonutChartLabelsBase);

export { DonutChartLabels };
