import React from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BarChartBarInfo, BarChartColor, BarChartMode, BarChartTooltipSort } from './bar-chart-types';

export interface TooltipRow {
    info: BarChartBarInfo;
    color: BarChartColor;
}

interface BarChartTooltipContentProps {
    title: string;
    rows: TooltipRow[];
    total: number;
    mode: BarChartMode;
    sort: BarChartTooltipSort;
    showTotal: boolean;
    format: (value: number, info?: BarChartBarInfo) => string;
}

const formatShare = (share: number) => `${Math.round(share * 1000) / 10}%`;

const sortRows = (rows: TooltipRow[], sort: BarChartTooltipSort): TooltipRow[] => {
    if (sort === 'none') return rows;
    const direction = sort === 'ascending' ? 1 : -1;
    return rows.slice().sort((a, b) => (a.info.value - b.info.value) * direction);
};

const BarChartTooltipContent: React.FC<BarChartTooltipContentProps> = ({ title, rows, total, mode, sort, showTotal, format }) => {
    const barRows = rows.filter(({ info }) => info.series.type !== 'line').length;
    return (
        <>
            <span className="eui-bar-chart-tooltip-title">{title}</span>
            {sortRows(rows, sort).map(({ info, color }) => {
                const tone = toneProps(color);
                return (
                    <span key={`${info.series.key}-${info.datumIndex}`} className="eui-bar-chart-tooltip-row">
                        <span
                            className={cn('eui-bar-chart-swatch', tone.className, { 'eui-bar-chart-swatch-line': info.series.type === 'line' })}
                            style={tone.style}
                            aria-hidden="true"
                        />
                        <span className="eui-bar-chart-tooltip-label">{info.series.label}</span>
                        <strong className="eui-bar-chart-tooltip-value">{format(info.value, info)}</strong>
                        {mode !== 'grouped' && info.share !== null && <span className="eui-bar-chart-tooltip-share">{formatShare(info.share)}</span>}
                    </span>
                );
            })}
            {showTotal && barRows > 1 && (
                <span className="eui-bar-chart-tooltip-row eui-bar-chart-tooltip-total">
                    <span className="eui-bar-chart-tooltip-label">Total</span>
                    <strong className="eui-bar-chart-tooltip-value">{format(total)}</strong>
                </span>
            )}
        </>
    );
};

export { BarChartTooltipContent };
