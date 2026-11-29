import React from 'react';

import cn from 'classnames';

import type { WedgeNode } from './polar-area-chart-data';
import type { PolarAreaChartWedgeInfo } from './polar-area-chart-types';
import { PolarAreaChartSwatch } from './PolarAreaChartLegend';

interface PolarAreaChartTooltipContentProps {
    active: WedgeNode;
    stack: WedgeNode[];
    stacked: boolean;
    format: (value: number, info?: PolarAreaChartWedgeInfo) => string;
    formatShare: (share: number, info?: PolarAreaChartWedgeInfo) => string;
    missingText: string;
}

const PolarAreaChartTooltipContent: React.FC<PolarAreaChartTooltipContentProps> = ({ active, stack, stacked, format, formatShare, missingText }) => {
    const { info } = active;
    if (!stacked) {
        return (
            <>
                <span className="eui-polar-area-chart-tooltip-row eui-polar-area-chart-tooltip-head">
                    <PolarAreaChartSwatch color={active.color} />
                    <span className="eui-polar-area-chart-tooltip-title">{info.datum.label}</span>
                </span>
                <span className="eui-polar-area-chart-tooltip-row">
                    <span className="eui-polar-area-chart-tooltip-label">Value</span>
                    <strong className="eui-polar-area-chart-tooltip-value">{active.missing ? missingText : format(info.value, info)}</strong>
                </span>
                {!active.missing && (
                    <span className="eui-polar-area-chart-tooltip-row">
                        <span className="eui-polar-area-chart-tooltip-label">Share</span>
                        <strong className="eui-polar-area-chart-tooltip-value">{formatShare(info.share, info)}</strong>
                    </span>
                )}
                {info.datum.description && <span className="eui-polar-area-chart-tooltip-description">{info.datum.description}</span>}
            </>
        );
    }
    return (
        <>
            <span className="eui-polar-area-chart-tooltip-title">{info.datum.label}</span>
            {stack
                .slice()
                .reverse()
                .map((node) => (
                    <span key={node.key} className={cn('eui-polar-area-chart-tooltip-row', { 'eui-polar-area-chart-tooltip-row-active': node.key === active.key })}>
                        <PolarAreaChartSwatch color={node.color} />
                        <span className="eui-polar-area-chart-tooltip-label">{node.info.series?.label}</span>
                        <strong className="eui-polar-area-chart-tooltip-value">{node.missing ? missingText : format(node.info.value, node.info)}</strong>
                    </span>
                ))}
            <span className="eui-polar-area-chart-tooltip-row eui-polar-area-chart-tooltip-total">
                <span className="eui-polar-area-chart-tooltip-label">Total</span>
                <strong className="eui-polar-area-chart-tooltip-value">{format(info.total)}</strong>
            </span>
            {info.datum.description && <span className="eui-polar-area-chart-tooltip-description">{info.datum.description}</span>}
        </>
    );
};

export { PolarAreaChartTooltipContent };
