import React, { memo } from 'react';

import cn from 'classnames';

import type { AxisTitleShape, ScatterChartLayout } from './scatter-chart-layout';
import { translateStyle } from './scatter-chart-paths';
import type { ScatterChartGridStyle } from './scatter-chart-types';

interface ScatterChartAxisProps {
    layout: ScatterChartLayout;
    showGrid: boolean;
    showXGrid: boolean;
    gridStyle: ScatterChartGridStyle;
    showAxisLine: boolean;
    showZeroLines: boolean;
}

const AxisTitle: React.FC<{ title: AxisTitleShape }> = ({ title }) => (
    <text
        className="eui-scatter-chart-axis-title"
        textAnchor="middle"
        dominantBaseline={title.rotate ? 'central' : undefined}
        style={translateStyle(title.x, title.y, title.rotate ? 90 : 0)}
    >
        {title.text}
    </text>
);

const ScatterChartAxisBase: React.FC<ScatterChartAxisProps> = ({ layout, showGrid, showXGrid, gridStyle, showAxisLine, showZeroLines }) => {
    const { plot, yTicks, xTicks, xLabelOffset, yTitle, xTitle, zeroX, zeroY } = layout;
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const gridClass = cn('eui-scatter-chart-grid', { [`eui-scatter-chart-grid-${gridStyle}`]: gridStyle !== 'solid' });
    return (
        <g className="eui-scatter-chart-axis">
            {showGrid &&
                yTicks.map((tick) => <line key={`g${tick.value}`} className={gridClass} x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, tick.position)} />)}
            {showXGrid &&
                xTicks.map((tick) => <line key={`xg${tick.value}`} className={gridClass} x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(tick.position, plot.top)} />)}
            {showZeroLines && zeroY !== null && <line className="eui-scatter-chart-zero" x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, zeroY)} />}
            {showZeroLines && zeroX !== null && <line className="eui-scatter-chart-zero" x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(zeroX, plot.top)} />}
            {showAxisLine && (
                <>
                    <line className="eui-scatter-chart-domain" x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, plot.bottom)} />
                    <line className="eui-scatter-chart-domain" x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(plot.left, plot.top)} />
                </>
            )}
            {yTicks.map((tick) =>
                tick.showLabel ? (
                    <text key={`t${tick.value}`} className="eui-scatter-chart-tick" textAnchor="end" dominantBaseline="central" style={translateStyle(plot.left - 8, tick.position)}>
                        {tick.label}
                    </text>
                ) : null,
            )}
            {xTicks.map((tick) =>
                tick.showLabel ? (
                    <text key={`x${tick.value}`} className="eui-scatter-chart-tick" textAnchor="middle" style={translateStyle(tick.position, xLabelOffset)}>
                        {tick.label}
                    </text>
                ) : null,
            )}
            {yTitle && <AxisTitle title={yTitle} />}
            {xTitle && <AxisTitle title={xTitle} />}
        </g>
    );
};

const ScatterChartAxis = memo(ScatterChartAxisBase);

export { ScatterChartAxis };
