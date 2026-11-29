import React from 'react';

import type { LineChartColor, LineChartLineStyle, LineChartMode, LineChartPointInfo, LineChartTooltipSort } from './line-chart-types';
import { LineChartSwatch } from './LineChartLegend';

export interface TooltipRow {
    info: LineChartPointInfo;
    color: LineChartColor;
    lineStyle: LineChartLineStyle;
    area: boolean;
}

interface LineChartTooltipContentProps {
    title: string;
    rows: TooltipRow[];
    total: number;
    mode: LineChartMode;
    sort: LineChartTooltipSort;
    showTotal: boolean;
    format: (value: number, info?: LineChartPointInfo) => string;
}

const formatShare = (share: number) => `${Math.round(share * 1000) / 10}%`;

const sortRows = (rows: TooltipRow[], sort: LineChartTooltipSort): TooltipRow[] => {
    if (sort === 'none') return rows;
    const direction = sort === 'ascending' ? 1 : -1;
    return rows.slice().sort((a, b) => (a.info.value - b.info.value) * direction);
};

const LineChartTooltipContent: React.FC<LineChartTooltipContentProps> = ({ title, rows, total, mode, sort, showTotal, format }) => (
    <>
        <span className="eui-line-chart-tooltip-title">{title}</span>
        {sortRows(rows, sort).map(({ info, color, lineStyle, area }) => (
            <span key={`${info.series.key}-${info.datumIndex}`} className="eui-line-chart-tooltip-row">
                <LineChartSwatch color={color} lineStyle={lineStyle} area={area} />
                <span className="eui-line-chart-tooltip-label">{info.series.label}</span>
                <strong className="eui-line-chart-tooltip-value">{format(info.value, info)}</strong>
                {mode !== 'normal' && info.share !== null && <span className="eui-line-chart-tooltip-share">{formatShare(info.share)}</span>}
            </span>
        ))}
        {showTotal && rows.length > 1 && (
            <span className="eui-line-chart-tooltip-row eui-line-chart-tooltip-total">
                <span className="eui-line-chart-tooltip-label">Total</span>
                <strong className="eui-line-chart-tooltip-value">{format(total)}</strong>
            </span>
        )}
    </>
);

export { LineChartTooltipContent };
