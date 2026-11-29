import React from 'react';

import type { RadarChartColor, RadarChartLineStyle, RadarChartPointInfo } from './radar-chart-types';
import { RadarChartSwatch } from './RadarChartLegend';

export interface TooltipRow {
    info: RadarChartPointInfo;
    color: RadarChartColor;
    lineStyle: RadarChartLineStyle;
    fill: boolean;
    missing: boolean;
}

interface RadarChartTooltipContentProps {
    title: string;
    description: string | undefined;
    rows: TooltipRow[];
    missingText: string;
    format: (value: number, info?: RadarChartPointInfo) => string;
}

const RadarChartTooltipContent: React.FC<RadarChartTooltipContentProps> = ({ title, description, rows, missingText, format }) => (
    <>
        <span className="eui-radar-chart-tooltip-title">{title}</span>
        {rows.map(({ info, color, lineStyle, fill, missing }) => (
            <span key={info.series.key} className="eui-radar-chart-tooltip-row">
                <RadarChartSwatch color={color} lineStyle={lineStyle} fill={fill} />
                <span className="eui-radar-chart-tooltip-label">{info.series.label}</span>
                <strong className="eui-radar-chart-tooltip-value">{missing ? missingText : format(info.value, info)}</strong>
            </span>
        ))}
        {description && <span className="eui-radar-chart-tooltip-description">{description}</span>}
    </>
);

export { RadarChartTooltipContent };
