import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './scatter-chart-colors';
import type { SeriesShape } from './scatter-chart-layout';
import { markerTransform, strokeClass, unitMarker } from './scatter-chart-paths';

interface ScatterChartPointsProps {
    series: SeriesShape[];
    clipId: string;
    focusSeries: string | null;
}

const ScatterChartPointsBase: React.FC<ScatterChartPointsProps> = ({ series, clipId, focusSeries }) => (
    <g className="eui-scatter-chart-series" clipPath={`url(#${clipId})`} aria-hidden="true">
        {series.map((s) => {
            const tone = toneProps(s.color);
            const d = unitMarker(s.marker);
            return (
                <g
                    key={s.id}
                    className={cn('eui-scatter-chart-series-group', tone.className, { 'eui-scatter-chart-series-dim': focusSeries !== null && focusSeries !== s.key })}
                    style={tone.style}
                >
                    {s.line && <path className={strokeClass('eui-scatter-chart-line', s.lineStyle)} d={s.line} />}
                    {s.trend && <path className="eui-scatter-chart-trend" d={s.trend.path} />}
                    {s.drawOrder.map((i) => {
                        const point = s.points[i];
                        const pointTone = point.color === s.color ? null : toneProps(point.color);
                        return (
                            <path
                                key={point.id}
                                d={d}
                                vectorEffect="non-scaling-stroke"
                                className={cn('eui-scatter-chart-marker', pointTone && ['eui-scatter-chart-point-tone', pointTone.className], { 'eui-scatter-chart-marker-cross': s.marker === 'cross' })}
                                style={{ ...pointTone?.style, ...markerTransform(point.x, point.y, point.r), fillOpacity: s.fillOpacity }}
                            />
                        );
                    })}
                </g>
            );
        })}
    </g>
);

const ScatterChartPoints = memo(ScatterChartPointsBase);

export { ScatterChartPoints };
