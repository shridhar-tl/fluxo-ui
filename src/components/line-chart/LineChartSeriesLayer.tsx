import React, { memo, useMemo } from 'react';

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

interface SeriesGroupProps {
    shape: SeriesShape;
    focusSeries: string | null;
    children: React.ReactNode;
}

const lineClass = (lineStyle: LineChartLineStyle) =>
    cn('eui-line-chart-path', { 'eui-line-chart-path-dashed': lineStyle === 'dashed', 'eui-line-chart-path-dotted': lineStyle === 'dotted' });

const SeriesGroup: React.FC<SeriesGroupProps> = ({ shape, focusSeries, children }) => {
    const tone = toneProps(shape.color);
    const style = { ...tone.style, '--eui-line-chart-area-opacity': shape.areaOpacity } as React.CSSProperties;
    return (
        <g
            className={cn('eui-line-chart-series', tone.className, {
                'eui-line-chart-series-dim': focusSeries !== null && focusSeries !== shape.key,
                'eui-line-chart-series-focus': focusSeries === shape.key,
            })}
            style={style}
            opacity={shape.opacity}
        >
            {children}
        </g>
    );
};

const LineChartSeriesLayerBase: React.FC<LineChartSeriesLayerProps> = ({ series, defsId, clipId, areaFill, focusSeries }) => {
    const areas = useMemo(() => series.filter((s) => s.area).sort((a, b) => b.areaSize - a.areaSize), [series]);
    return (
        <g className="eui-line-chart-series-layer" clipPath={`url(#${clipId})`} aria-hidden="true">
            {areas.map((s) => {
                const gradient = areaFill === 'gradient' && !s.zones.length;
                return (
                    <SeriesGroup key={`a-${s.id}`} shape={s} focusSeries={focusSeries}>
                        {s.zones.length ? (
                            s.zones.map((zone) => {
                                const zoneTone = toneProps(zone.color);
                                return (
                                    <g key={zone.id} clipPath={`url(#${defsId}-z-${s.position}-${zone.id})`} className={cn('eui-line-chart-zone', zoneTone.className)} style={zoneTone.style}>
                                        <path d={s.area} className="eui-line-chart-area" style={pathStyle(s.area)} />
                                    </g>
                                );
                            })
                        ) : (
                            <path
                                d={s.area}
                                className={cn('eui-line-chart-area', { 'eui-line-chart-area-gradient': gradient })}
                                style={gradient ? { ...pathStyle(s.area), fill: `url(#${defsId}-a-${s.position})` } : pathStyle(s.area)}
                            />
                        )}
                    </SeriesGroup>
                );
            })}
            {series.map(
                (s) =>
                    s.path && (
                        <SeriesGroup key={`l-${s.id}`} shape={s} focusSeries={focusSeries}>
                            {s.zones.length ? (
                                s.zones.map((zone) => {
                                    const zoneTone = toneProps(zone.color);
                                    return (
                                        <g key={zone.id} clipPath={`url(#${defsId}-z-${s.position}-${zone.id})`} className={cn('eui-line-chart-zone', zoneTone.className)} style={zoneTone.style}>
                                            <path d={s.path} className={lineClass(zone.lineStyle)} style={{ ...pathStyle(s.path), strokeWidth: s.width }} />
                                        </g>
                                    );
                                })
                            ) : (
                                <path d={s.path} className={lineClass(s.lineStyle)} style={{ ...pathStyle(s.path), strokeWidth: s.width }} />
                            )}
                        </SeriesGroup>
                    ),
            )}
        </g>
    );
};

const LineChartSeriesLayer = memo(LineChartSeriesLayerBase);

export { LineChartSeriesLayer };
