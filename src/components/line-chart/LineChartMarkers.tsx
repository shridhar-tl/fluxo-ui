import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { SeriesShape } from './line-chart-layout';
import { markerPath, translateStyle } from './line-chart-paths';

interface LineChartMarkersProps {
    series: SeriesShape[];
    focusSeries: string | null;
}

const LineChartMarkersBase: React.FC<LineChartMarkersProps> = ({ series, focusSeries }) => (
    <g className="eui-line-chart-markers" aria-hidden="true">
        {series.map((s) => {
            if (!s.markers.length) return null;
            const d = markerPath(s.markerShape, s.markerSize);
            return (
                <g key={s.id} className={cn('eui-line-chart-marker-group', { 'eui-line-chart-series-dim': focusSeries !== null && focusSeries !== s.key })} opacity={s.opacity}>
                    {s.markers.map((marker) => {
                        const tone = toneProps(marker.color);
                        return <path key={marker.id} d={d} className={cn('eui-line-chart-marker', tone.className)} style={{ ...tone.style, ...translateStyle(marker.x, marker.y) }} />;
                    })}
                </g>
            );
        })}
    </g>
);

const LineChartMarkers = memo(LineChartMarkersBase);

export { LineChartMarkers };
