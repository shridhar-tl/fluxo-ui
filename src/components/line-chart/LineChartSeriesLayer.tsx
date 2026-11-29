import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { SeriesShape } from './line-chart-layout';
import { pathStyle } from './line-chart-paths';
import type { LineChartAreaFill, LineChartLineStyle } from './line-chart-types';

interface LineChartSeriesLayerProps {
    series: SeriesShape[];
    defsId: string;
    clipId: string;
    areaFill: LineChartAreaFill;
    focusSeries: string | null;
}

const lineClass = (lineStyle: LineChartLineStyle) =>
    cn('eui-line-chart-path', { 'eui-line-chart-path-dashed': lineStyle === 'dashed', 'eui-line-chart-path-dotted': lineStyle === 'dotted' });

const LineChartSeriesLayerBase: React.FC<LineChartSeriesLayerProps> = ({ series, defsId, clipId, areaFill, focusSeries }) => (
    <g className="eui-line-chart-series-layer" clipPath={`url(#${clipId})`} aria-hidden="true">
        {series.map((s) => {
            const tone = toneProps(s.color);
            const dimmed = focusSeries !== null && focusSeries !== s.key;
            const strokeStyle = { ...pathStyle(s.path), strokeWidth: s.width };
            const gradient = areaFill === 'gradient' && !s.zones.length;
            const groupStyle = { ...tone.style, '--eui-line-chart-area-opacity': s.areaOpacity } as React.CSSProperties;
            return (
                <g
                    key={s.id}
                    className={cn('eui-line-chart-series', tone.className, { 'eui-line-chart-series-dim': dimmed, 'eui-line-chart-series-focus': focusSeries === s.key })}
                    style={groupStyle}
                    opacity={s.opacity}
                >
                    {s.zones.length ? (
                        s.zones.map((zone) => {
                            const zoneTone = toneProps(zone.color);
                            return (
                                <g key={zone.id} clipPath={`url(#${defsId}-z-${s.position}-${zone.id})`} className={cn('eui-line-chart-zone', zoneTone.className)} style={zoneTone.style}>
                                    {s.area && <path d={s.area} className="eui-line-chart-area" style={pathStyle(s.area)} />}
                                    {s.path && <path d={s.path} className={lineClass(zone.lineStyle)} style={strokeStyle} />}
                                </g>
                            );
                        })
                    ) : (
                        <>
                            {s.area && (
                                <path
                                    d={s.area}
                                    className={cn('eui-line-chart-area', { 'eui-line-chart-area-gradient': gradient })}
                                    style={pathStyle(s.area)}
                                    fill={gradient ? `url(#${defsId}-a-${s.position})` : undefined}
                                />
                            )}
                            {s.path && <path d={s.path} className={lineClass(s.lineStyle)} style={strokeStyle} />}
                        </>
                    )}
                </g>
            );
        })}
    </g>
);

const LineChartSeriesLayer = memo(LineChartSeriesLayerBase);

export { LineChartSeriesLayer };
