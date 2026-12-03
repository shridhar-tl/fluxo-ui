import React, { memo } from 'react';

import cn from 'classnames';

import type { AxisTitleShape, LineChartLayout } from './line-chart-layout';
import { translateStyle } from './line-chart-paths';
import type { LineChartGridStyle } from './line-chart-types';

interface LineChartAxisProps {
    layout: LineChartLayout;
    showGrid: boolean;
    showXGrid: boolean;
    gridStyle: LineChartGridStyle;
    showAxisLine: boolean;
    showZeroLine: boolean;
}

const AxisTitle: React.FC<{ title: AxisTitleShape }> = ({ title }) => (
    <text
        className="eui-line-chart-axis-title"
        textAnchor="middle"
        dominantBaseline={title.rotate ? 'central' : undefined}
        style={translateStyle(title.x, title.y, title.rotate ? 90 : 0)}
    >
        {title.text}
    </text>
);

const LineChartAxisBase: React.FC<LineChartAxisProps> = ({ layout, showGrid, showXGrid, gridStyle, showAxisLine, showZeroLine }) => {
    const { plot, yTicks, secondaryTicks, xTicks, xRotation, xLabelOffset, secondaryTickOffset, yTitle, xTitle, secondaryTitle, zeroLine } = layout;
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const gridClass = cn('eui-line-chart-grid', { [`eui-line-chart-grid-${gridStyle}`]: gridStyle !== 'solid' });
    const flat = xRotation === 0;
    return (
        <g className="eui-line-chart-axis">
            {showGrid &&
                yTicks.map((tick) => <line key={`g${tick.value}`} className={gridClass} x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, tick.position)} />)}
            {showXGrid &&
                xTicks.map((tick) => (
                    <line
                        key={`xg${tick.value}`}
                        className={cn(gridClass, { 'eui-line-chart-grid-major': tick.major })}
                        x1={0}
                        x2={0}
                        y1={0}
                        y2={plotHeight}
                        style={translateStyle(tick.position, plot.top)}
                    />
                ))}
            {showZeroLine && zeroLine !== null && <line className="eui-line-chart-zero" x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, zeroLine)} />}
            {showAxisLine && <line className="eui-line-chart-domain" x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, plot.bottom)} />}
            {yTicks.map((tick) =>
                tick.showLabel ? (
                    <text key={`t${tick.value}`} className="eui-line-chart-tick" textAnchor="end" dominantBaseline="central" style={translateStyle(plot.left - 8, tick.position)}>
                        {tick.label}
                    </text>
                ) : null,
            )}
            {secondaryTicks?.map((tick) =>
                tick.showLabel ? (
                    <text
                        key={`s${tick.value}`}
                        className="eui-line-chart-tick eui-line-chart-tick-secondary"
                        textAnchor="start"
                        dominantBaseline="central"
                        style={translateStyle(secondaryTickOffset, tick.position)}
                    >
                        {tick.label}
                    </text>
                ) : null,
            )}
            {xTicks.map((tick) =>
                tick.showLabel && !layout.customXLabels ? (
                    <text
                        key={`x${tick.value}`}
                        className={cn('eui-line-chart-x-tick', { 'eui-line-chart-x-tick-major': tick.major })}
                        textAnchor={flat ? 'middle' : 'end'}
                        dominantBaseline={flat ? undefined : 'central'}
                        style={translateStyle(tick.position, xLabelOffset, flat ? 0 : xRotation)}
                    >
                        {tick.label}
                    </text>
                ) : null,
            )}
            {yTitle && <AxisTitle title={yTitle} />}
            {xTitle && <AxisTitle title={xTitle} />}
            {secondaryTitle && <AxisTitle title={secondaryTitle} />}
        </g>
    );
};

const LineChartAxis = memo(LineChartAxisBase);

export { LineChartAxis };
