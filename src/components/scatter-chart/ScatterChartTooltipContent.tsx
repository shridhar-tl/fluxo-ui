import React from 'react';

import type { ScatterChartColor, ScatterChartMarkerShape, ScatterChartPointInfo } from './scatter-chart-types';
import { ScatterChartSwatch } from './ScatterChartLegend';

export interface TooltipField {
    label: string;
    value: string;
}

interface ScatterChartTooltipContentProps {
    info: ScatterChartPointInfo;
    color: ScatterChartColor;
    marker: ScatterChartMarkerShape;
    showSeries: boolean;
    fields: TooltipField[];
}

const ScatterChartTooltipContent: React.FC<ScatterChartTooltipContentProps> = ({ info, color, marker, showSeries, fields }) => {
    const title = info.point.label ?? info.series.label;
    const seriesRow = showSeries && info.point.label !== undefined;
    return (
        <>
            <span className="eui-scatter-chart-tooltip-title">
                {!seriesRow && <ScatterChartSwatch color={color} marker={marker} />}
                {title}
            </span>
            {seriesRow && (
                <span className="eui-scatter-chart-tooltip-row">
                    <ScatterChartSwatch color={color} marker={marker} />
                    <span className="eui-scatter-chart-tooltip-label">{info.series.label}</span>
                </span>
            )}
            {fields.map((field) => (
                <span key={field.label} className="eui-scatter-chart-tooltip-row">
                    <span className="eui-scatter-chart-tooltip-label">{field.label}</span>
                    <strong className="eui-scatter-chart-tooltip-value">{field.value}</strong>
                </span>
            ))}
            {info.point.description && <span className="eui-scatter-chart-tooltip-description">{info.point.description}</span>}
        </>
    );
};

export { ScatterChartTooltipContent };
