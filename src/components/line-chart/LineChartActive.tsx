import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { PlotArea } from './line-chart-layout';
import { markerPath, translateStyle } from './line-chart-paths';
import type { LineChartColor, LineChartCrosshair, LineChartMarkerShape } from './line-chart-types';

export interface ActivePointShape {
    id: string;
    x: number;
    y: number;
    color: LineChartColor;
    shape: LineChartMarkerShape;
    size: number;
}

interface LineChartActiveProps {
    plot: PlotArea;
    crosshair: LineChartCrosshair;
    x: number | null;
    y: number | null;
    points: ActivePointShape[];
}

const LineChartActiveBase: React.FC<LineChartActiveProps> = ({ plot, crosshair, x, y, points }) => {
    if (x === null) return null;
    const inside = x >= plot.left - 0.5 && x <= plot.right + 0.5;
    return (
        <g className="eui-line-chart-active" aria-hidden="true">
            {crosshair !== 'none' && inside && <line className="eui-line-chart-crosshair" x1={0} x2={0} y1={0} y2={plot.bottom - plot.top} style={translateStyle(x, plot.top)} />}
            {crosshair === 'xy' && y !== null && y >= plot.top && y <= plot.bottom && (
                <line className="eui-line-chart-crosshair" x1={0} x2={plot.right - plot.left} y1={0} y2={0} style={translateStyle(plot.left, y)} />
            )}
            {points.map((point) => {
                if (point.y < plot.top - 2 || point.y > plot.bottom + 2 || !inside) return null;
                const tone = toneProps(point.color);
                return (
                    <path
                        key={point.id}
                        d={markerPath(point.shape === 'none' ? 'circle' : point.shape, point.size + 4)}
                        className={cn('eui-line-chart-marker', 'eui-line-chart-marker-active', tone.className)}
                        style={{ ...tone.style, ...translateStyle(point.x, point.y) }}
                    />
                );
            })}
        </g>
    );
};

const LineChartActive = memo(LineChartActiveBase);

export { LineChartActive };
