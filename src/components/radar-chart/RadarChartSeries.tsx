import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './radar-chart-colors';
import type { SeriesShape } from './radar-chart-layout';
import { markerPath, pathStyle, r2, translateStyle } from './radar-chart-paths';
import type { RadarChartMarkerVisibility } from './radar-chart-types';

interface RadarChartSeriesProps {
    series: SeriesShape[];
    focusSeries: string | null;
    markers: RadarChartMarkerVisibility;
    origin: string;
}

interface RadarChartActiveProps {
    series: SeriesShape[];
    axis: number | null;
    seriesKey: string | null;
}

const RadarChartSeriesBase: React.FC<RadarChartSeriesProps> = ({ series, focusSeries, markers, origin }) => (
    <g className="eui-radar-chart-series-layer" style={{ transformOrigin: origin }} aria-hidden="true">
        {series.map((s) => {
            const tone = toneProps(s.color);
            const dimmed = focusSeries !== null && focusSeries !== s.key;
            const groupStyle = { ...tone.style, '--eui-radar-chart-fill-opacity': s.fillOpacity } as React.CSSProperties;
            const d = markers === 'always' ? markerPath(s.marker, s.markerSize) : '';
            return (
                <g
                    key={s.id}
                    className={cn('eui-radar-chart-series', tone.className, { 'eui-radar-chart-series-dim': dimmed, 'eui-radar-chart-series-focus': focusSeries === s.key })}
                    style={groupStyle}
                >
                    {s.path && (
                        <path
                            d={s.path}
                            style={{ ...pathStyle(s.path), strokeWidth: s.lineWidth }}
                            className={cn('eui-radar-chart-shape', {
                                'eui-radar-chart-shape-filled': s.fill,
                                'eui-radar-chart-shape-dashed': s.lineStyle === 'dashed',
                                'eui-radar-chart-shape-dotted': s.lineStyle === 'dotted',
                            })}
                        />
                    )}
                    {d &&
                        s.points.map((p, i) => (p.missing ? null : <path key={`m-${i}`} d={d} className="eui-radar-chart-marker" style={translateStyle(p.x, p.y)} />))}
                    {s.labels.map((label) => (
                        <text key={label.id} className="eui-radar-chart-value" x={r2(label.x)} y={r2(label.y)} textAnchor="middle" dominantBaseline="middle">
                            {label.text}
                        </text>
                    ))}
                </g>
            );
        })}
    </g>
);

const RadarChartActiveBase: React.FC<RadarChartActiveProps> = ({ series, axis, seriesKey }) => {
    if (axis === null) return null;
    return (
        <g className="eui-radar-chart-active" aria-hidden="true">
            {series.map((s) => {
                if (seriesKey !== null && s.key !== seriesKey) return null;
                const p = s.points[axis];
                if (!p || p.missing) return null;
                const tone = toneProps(s.color);
                return (
                    <path
                        key={s.id}
                        d={markerPath(s.marker === 'none' ? 'circle' : s.marker, Math.max(6, s.markerSize) + 4)}
                        className={cn('eui-radar-chart-marker', 'eui-radar-chart-marker-active', tone.className)}
                        style={{ ...tone.style, ...translateStyle(p.x, p.y) }}
                    />
                );
            })}
        </g>
    );
};

const RadarChartSeriesLayer = memo(RadarChartSeriesBase);
const RadarChartActive = memo(RadarChartActiveBase);

export { RadarChartActive, RadarChartSeriesLayer };
