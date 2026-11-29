import React, { memo } from 'react';

import { cssColor } from './line-chart-colors';
import type { PlotArea, SeriesShape } from './line-chart-layout';

interface LineChartDefsProps {
    id: string;
    clipId: string;
    plot: PlotArea;
    series: SeriesShape[];
    gradient: boolean;
}

const clipBleed = 4;

const LineChartDefsBase: React.FC<LineChartDefsProps> = ({ id, clipId, plot, series, gradient }) => {
    const width = plot.right - plot.left;
    return (
        <defs>
            <clipPath id={clipId}>
                <rect className="eui-line-chart-clip-rect" x={plot.left} y={plot.top - clipBleed} width={Math.max(0, width)} height={Math.max(0, plot.bottom - plot.top + clipBleed * 2)} />
            </clipPath>
            {series.map((s) => (
                <React.Fragment key={s.id}>
                    {gradient && s.area && !s.zones.length && (
                        <linearGradient id={`${id}-a-${s.position}`} x1={0} y1={0} x2={0} y2={1}>
                            <stop offset="0" style={{ stopColor: cssColor(s.color), stopOpacity: Math.min(1, s.areaOpacity * 2) }} />
                            <stop offset="1" style={{ stopColor: cssColor(s.color), stopOpacity: 0 }} />
                        </linearGradient>
                    )}
                    {s.zones.map((zone) => (
                        <clipPath key={zone.id} id={`${id}-z-${s.position}-${zone.id}`}>
                            <rect x={plot.left - 10} y={zone.y0} width={Math.max(0, width + 20)} height={Math.max(0, zone.y1 - zone.y0)} />
                        </clipPath>
                    ))}
                </React.Fragment>
            ))}
        </defs>
    );
};

const LineChartDefs = memo(LineChartDefsBase);

export { LineChartDefs };
