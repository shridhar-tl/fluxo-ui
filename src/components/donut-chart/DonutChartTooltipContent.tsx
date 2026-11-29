import React from 'react';

import type { DonutChartColor, DonutChartSliceInfo } from './donut-chart-types';
import { DonutChartSwatch } from './DonutChartLegend';

interface DonutChartTooltipContentProps {
    info: DonutChartSliceInfo;
    color: DonutChartColor;
    shade: number | null;
    format: (value: number, info?: DonutChartSliceInfo) => string;
    formatShare: (share: number, info?: DonutChartSliceInfo) => string;
}

const groupedLimit = 5;

const DonutChartTooltipContent: React.FC<DonutChartTooltipContentProps> = ({ info, color, shade, format, formatShare }) => {
    const grouped = info.grouped;
    return (
        <>
            {info.parent && <span className="eui-donut-chart-tooltip-parent">{info.parent.label}</span>}
            <span className="eui-donut-chart-tooltip-row eui-donut-chart-tooltip-head">
                <DonutChartSwatch color={color} shade={shade} />
                <span className="eui-donut-chart-tooltip-title">{info.datum.label}</span>
            </span>
            <span className="eui-donut-chart-tooltip-row">
                <span className="eui-donut-chart-tooltip-label">Value</span>
                <strong className="eui-donut-chart-tooltip-value">{format(info.value, info)}</strong>
            </span>
            <span className="eui-donut-chart-tooltip-row">
                <span className="eui-donut-chart-tooltip-label">Share</span>
                <strong className="eui-donut-chart-tooltip-value">{formatShare(info.share, info)}</strong>
            </span>
            {info.parentShare !== null && info.parent && (
                <span className="eui-donut-chart-tooltip-row">
                    <span className="eui-donut-chart-tooltip-label">{`Of ${info.parent.label}`}</span>
                    <strong className="eui-donut-chart-tooltip-value">{formatShare(info.parentShare, info)}</strong>
                </span>
            )}
            {info.datum.description && <span className="eui-donut-chart-tooltip-description">{info.datum.description}</span>}
            {grouped && grouped.length > 0 && (
                <span className="eui-donut-chart-tooltip-group">
                    {grouped.slice(0, groupedLimit).map((datum, index) => (
                        <span key={`${datum.key ?? datum.label}-${index}`} className="eui-donut-chart-tooltip-row">
                            <span className="eui-donut-chart-tooltip-label">{datum.label}</span>
                            <span className="eui-donut-chart-tooltip-value">{format(typeof datum.value === 'number' ? datum.value : 0)}</span>
                        </span>
                    ))}
                    {grouped.length > groupedLimit && <span className="eui-donut-chart-tooltip-label">{`and ${grouped.length - groupedLimit} more`}</span>}
                </span>
            )}
        </>
    );
};

export { DonutChartTooltipContent };
