import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BarShape, LineShape } from './bar-chart-layout';
import { markerPath, pathStyle, translateStyle } from './bar-chart-paths';

interface BarChartLinesProps {
    lines: LineShape[];
    bars: BarShape[];
    byCategory: boolean;
    activeBar: number | null;
    activeCategory: number | null;
    highlightSeries: string | null;
    dimOnHover: boolean;
    clipId: string;
}

const BarChartLinesBase: React.FC<BarChartLinesProps> = ({ lines, bars, byCategory, activeBar, activeCategory, highlightSeries, dimOnHover, clipId }) => {
    if (!lines.length) return null;
    const anyActive = dimOnHover && !byCategory && activeBar !== null;
    return (
        <g className="eui-bar-chart-lines" aria-hidden="true">
            <g clipPath={`url(#${clipId})`}>
                {lines.map((line) => {
                    const tone = toneProps(line.color);
                    const dimmed = highlightSeries !== null && highlightSeries !== line.seriesKey;
                    return (
                        <g key={line.id} className={cn('eui-bar-chart-line', tone.className, { 'eui-bar-chart-line-dim': dimmed })} style={tone.style} opacity={line.opacity}>
                            {line.area && <path d={line.area} className="eui-bar-chart-line-area" style={pathStyle(line.area)} />}
                            <path
                                d={line.path}
                                className={cn('eui-bar-chart-line-path', { 'eui-bar-chart-line-dashed': line.dashed })}
                                style={{ ...pathStyle(line.path), strokeWidth: line.width }}
                            />
                        </g>
                    );
                })}
            </g>
            {bars.map((bar, index) => {
                if (bar.kind !== 'point') return null;
                const active = byCategory ? activeCategory === bar.datumIndex : activeBar === index;
                const shape = bar.marker === 'none' ? (active ? 'circle' : 'none') : bar.marker;
                const d = markerPath(shape, 0, 0, active ? bar.markerSize + 4 : bar.markerSize);
                if (!d) return null;
                const tone = toneProps(bar.color);
                return (
                    <path
                        key={`${bar.id}-m`}
                        d={d}
                        className={cn('eui-bar-chart-marker', tone.className, {
                            'eui-bar-chart-marker-active': active,
                            'eui-bar-chart-bar-dim': (anyActive && !active) || (highlightSeries !== null && highlightSeries !== bar.seriesKey),
                        })}
                        style={{ ...tone.style, ...translateStyle(bar.anchor.x, bar.anchor.y) }}
                        opacity={bar.opacity}
                    />
                );
            })}
        </g>
    );
};

const BarChartLines = memo(BarChartLinesBase);

export { BarChartLines };
