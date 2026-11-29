import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './scatter-chart-colors';
import type { PlotArea } from './scatter-chart-layout';
import { markerTransform, translateStyle, unitMarker } from './scatter-chart-paths';
import type { ScatterChartColor, ScatterChartMarkerShape } from './scatter-chart-types';

export interface ActivePointShape {
    x: number;
    y: number;
    r: number;
    color: ScatterChartColor;
    shape: ScatterChartMarkerShape;
}

interface ScatterChartActiveProps {
    plot: PlotArea;
    crosshair: boolean;
    point: ActivePointShape | null;
}

const ScatterChartActiveBase: React.FC<ScatterChartActiveProps> = ({ plot, crosshair, point }) => {
    if (!point) return null;
    const tone = toneProps(point.color);
    const insideX = point.x >= plot.left - 0.5 && point.x <= plot.right + 0.5;
    const insideY = point.y >= plot.top - 0.5 && point.y <= plot.bottom + 0.5;
    if (!insideX || !insideY) return null;
    return (
        <g className="eui-scatter-chart-active" aria-hidden="true">
            {crosshair && (
                <>
                    <line className="eui-scatter-chart-crosshair" x1={0} x2={0} y1={0} y2={plot.bottom - point.y} style={translateStyle(point.x, point.y)} />
                    <line className="eui-scatter-chart-crosshair" x1={0} x2={point.x - plot.left} y1={0} y2={0} style={translateStyle(plot.left, point.y)} />
                </>
            )}
            <path
                d={unitMarker(point.shape)}
                vectorEffect="non-scaling-stroke"
                className={cn('eui-scatter-chart-marker-active', tone.className)}
                style={{ ...tone.style, ...markerTransform(point.x, point.y, point.r + 3) }}
            />
        </g>
    );
};

const ScatterChartActive = memo(ScatterChartActiveBase);

export { ScatterChartActive };
