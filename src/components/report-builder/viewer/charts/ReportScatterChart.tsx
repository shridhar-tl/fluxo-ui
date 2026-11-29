import React, { useCallback, useMemo } from 'react';

import type { ScatterChartPointInfo, ScatterChartSeries } from '../../../scatter-chart/scatter-chart-types';
import { ScatterChart } from '../../../scatter-chart/ScatterChart';
import { labelFromFieldName } from '../../data/value-utils';
import { animationProps, colorProps, definedNumber, filledMarker, legendProps, type ReportChartProps } from './chart-common';
import { buildPointSeries } from './chart-data';
import { axisFormatter, chartLocale, getNumberFormatter, valueFormatter } from './chart-format';

const defaultBubbleRange: [number, number] = [4, 28];

export const ReportScatterChart: React.FC<ReportChartProps> = ({ type, p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const bubble = type === 'chart-bubble';
    const resolved = useMemo(() => buildPointSeries(rows, p, bubble), [rows, p, bubble]);

    const series = useMemo<ScatterChartSeries[]>(
        () =>
            resolved.map((s) => ({
                key: s.key,
                label: s.label,
                color: s.color,
                marker: filledMarker(s.config?.marker),
                data: s.points.map((pt) => ({ key: pt.key, x: pt.x, y: pt.y, size: pt.size, label: pt.label || undefined })),
            })),
        [resolved],
    );

    const formatY = useMemo(() => valueFormatter(p), [p]);
    const formatXTick = useMemo(() => axisFormatter(p.xAxis, p), [p]);
    const formatYTick = useMemo(() => axisFormatter(p.yAxis, p), [p]);
    const formatX = formatXTick ?? formatY;
    const formatSize = useMemo(() => getNumberFormatter({ locale }), [locale]);

    const handlePointClick = useCallback(
        (info: ScatterChartPointInfo) => {
            if (!onDrill) return;
            const point = resolved[info.seriesIndex]?.points[info.pointIndex];
            if (point) onDrill(point.row);
        },
        [onDrill, resolved],
    );

    const referenceLines = useMemo(
        () => (p.referenceLines ?? []).filter((r) => Number.isFinite(r.value)).map((r) => ({ value: r.value, label: r.label, color: r.color, lineStyle: r.lineStyle ?? 'dashed' })),
        [p.referenceLines],
    );

    const minSize = definedNumber(p.bubbleMinSize) ?? defaultBubbleRange[0];
    const maxSize = Math.max(minSize, definedNumber(p.bubbleMaxSize) ?? defaultBubbleRange[1]);
    const sizeField = p.radiusField?.trim();

    return (
        <ScatterChart
            series={series}
            height={height}
            xScale={p.xAxis?.scale ?? 'linear'}
            yScale={p.yAxis?.scale ?? 'linear'}
            xMin={definedNumber(p.xAxis?.min)}
            xMax={definedNumber(p.xAxis?.max)}
            yMin={definedNumber(p.yAxis?.min)}
            yMax={definedNumber(p.yAxis?.max)}
            xIncludeZero={p.xAxis?.beginAtZero ?? false}
            yIncludeZero={p.yAxis?.beginAtZero ?? false}
            xTickCount={definedNumber(p.xAxis?.tickCount)}
            yTickCount={definedNumber(p.yAxis?.tickCount)}
            showGrid={p.yAxis?.gridDisplay ?? true}
            showXGrid={p.xAxis?.gridDisplay ?? true}
            gridStyle={p.gridStyle ?? 'solid'}
            showXAxis={p.xAxis?.display ?? true}
            showYAxis={p.yAxis?.display ?? true}
            axisFontSize={definedNumber(p.axisFontSize)}
            xAxisLabel={p.xAxis?.title || undefined}
            yAxisLabel={p.yAxis?.title || undefined}
            marker={filledMarker(p.markerShape) ?? 'circle'}
            markerSize={definedNumber(p.markerSize)}
            fillOpacity={definedNumber(p.fillOpacity)}
            sizeRange={bubble ? [minSize, maxSize] : undefined}
            sizeLabel={bubble && sizeField ? labelFromFieldName(sizeField) : undefined}
            showSizeLegend={bubble && (p.showLegend ?? true)}
            trendline={p.trendline ? 'linear' : 'none'}
            valueLabels={p.showDataLabels ?? false}
            labelContent={p.labelField?.trim() ? 'label' : bubble ? 'size' : 'y'}
            referenceLines={referenceLines}
            {...colorProps(p)}
            {...legendProps(p, exportMode)}
            {...animationProps(p, exportMode)}
            showTooltip={p.tooltipEnabled ?? true}
            formatX={formatX}
            formatY={formatY}
            formatSize={formatSize}
            formatXTick={formatXTick}
            formatYTick={formatYTick}
            onPointClick={onDrill ? handlePointClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
