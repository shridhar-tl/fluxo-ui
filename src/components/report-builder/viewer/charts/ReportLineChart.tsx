import React, { useCallback, useMemo } from 'react';

import type { LineChartDatum, LineChartIndexInfo, LineChartMode, LineChartPointInfo, LineChartSeries } from '../../../line-chart/line-chart-types';
import { LineChart } from '../../../line-chart/LineChart';
import type { ChartComponentProps } from '../../report-definition-types';
import { animationProps, colorProps, definedNumber, legendProps, type ReportChartProps } from './chart-common';
import { buildCategories, resolveSeries } from './chart-data';
import { axisFormatter, chartLocale, valueFormatter } from './chart-format';

function lineMode(p: ChartComponentProps): LineChartMode {
    const mode = p.stackMode ?? 'none';
    return mode === 'none' ? 'normal' : mode;
}

export const ReportLineChart: React.FC<ReportChartProps> = ({ type, p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const area = p.areaFill ?? type === 'chart-area';

    const resolvedSeries = useMemo(() => resolveSeries(rows, p), [rows, p]);
    const categories = useMemo(() => buildCategories(rows, p, resolvedSeries, p.xAxisField?.trim() ?? '', locale), [rows, p, resolvedSeries, locale]);

    const series = useMemo<LineChartSeries[]>(
        () =>
            resolvedSeries.map((s) => {
                const c = s.config;
                return {
                    key: s.key,
                    label: s.label,
                    color: s.color,
                    axis: c?.axis ?? 'primary',
                    curve: c?.curve,
                    lineWidth: c?.lineWidth,
                    lineStyle: c?.lineStyle,
                    area: c?.area,
                    marker: c?.marker,
                };
            }),
        [resolvedSeries],
    );

    const data = useMemo<LineChartDatum[]>(() => categories.map((c) => ({ key: c.key, x: c.label, label: c.label, values: c.values })), [categories]);

    const formatValue = useMemo(() => valueFormatter(p), [p]);
    const formatTick = useMemo(() => axisFormatter(p.yAxis, p), [p]);
    const formatSecondaryTick = useMemo(() => axisFormatter(p.secondaryAxis, p), [p]);

    const drillAt = useCallback(
        (datumIndex: number, seriesKey: string | undefined) => {
            if (!onDrill) return;
            const category = categories[datumIndex];
            if (!category) return;
            const key = seriesKey ?? resolvedSeries[0]?.key;
            const row = key ? category.rows[key] : undefined;
            if (row) onDrill(row);
        },
        [onDrill, categories, resolvedSeries],
    );

    const handlePointClick = useCallback((info: LineChartPointInfo) => drillAt(info.datumIndex, info.series.key), [drillAt]);
    const handleIndexClick = useCallback((info: LineChartIndexInfo) => drillAt(info.datumIndex, info.point?.series.key), [drillAt]);

    const referenceLines = useMemo(
        () => (p.referenceLines ?? []).filter((r) => Number.isFinite(r.value)).map((r) => ({ value: r.value, label: r.label, color: r.color, lineStyle: r.lineStyle ?? 'dashed' })),
        [p.referenceLines],
    );

    const tooltipEnabled = p.tooltipEnabled ?? true;

    return (
        <LineChart
            data={data}
            series={series}
            mode={lineMode(p)}
            height={height}
            xAxisType="category"
            yScale={p.yAxis?.scale ?? 'linear'}
            curve={p.curve ?? 'smooth'}
            lineWidth={definedNumber(p.lineWidth)}
            lineStyle={p.lineStyle ?? 'solid'}
            area={area}
            areaFill={p.areaGradient === false ? 'solid' : 'gradient'}
            areaOpacity={definedNumber(p.areaOpacity)}
            connectNulls={p.connectNulls ?? false}
            markers={p.markers ?? 'always'}
            markerShape={p.markerShape ?? 'circle'}
            markerSize={definedNumber(p.markerSize)}
            min={definedNumber(p.yAxis?.min)}
            max={definedNumber(p.yAxis?.max)}
            includeZero={p.yAxis?.beginAtZero ?? false}
            secondaryMin={definedNumber(p.secondaryAxis?.min)}
            secondaryMax={definedNumber(p.secondaryAxis?.max)}
            tickCount={definedNumber(p.yAxis?.tickCount)}
            showGrid={p.yAxis?.gridDisplay ?? true}
            showXGrid={p.xAxis?.gridDisplay ?? false}
            gridStyle={p.gridStyle ?? 'solid'}
            showYAxis={p.yAxis?.display ?? true}
            showXAxis={p.xAxis?.display ?? true}
            axisFontSize={definedNumber(p.axisFontSize)}
            xLabelRotation={p.xAxis?.labelRotation ?? 'auto'}
            yAxisLabel={p.yAxis?.title || undefined}
            xAxisLabel={p.xAxis?.title || undefined}
            secondaryAxisLabel={p.secondaryAxis?.title || undefined}
            valueLabels={p.showDataLabels ? 'all' : 'none'}
            {...colorProps(p)}
            {...legendProps(p, exportMode)}
            {...animationProps(p, exportMode)}
            referenceLines={referenceLines}
            tooltipMode={tooltipEnabled ? (p.tooltipMode === 'single' ? 'nearest' : 'index') : 'none'}
            tooltipShowTotal={p.tooltipShowTotal ?? false}
            formatValue={formatValue}
            formatLabel={formatValue}
            formatTick={formatTick}
            formatSecondaryTick={formatSecondaryTick}
            onPointClick={onDrill ? handlePointClick : undefined}
            onIndexClick={onDrill ? handleIndexClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
