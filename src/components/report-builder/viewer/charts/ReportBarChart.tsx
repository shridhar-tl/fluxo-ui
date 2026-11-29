import React, { useCallback, useMemo } from 'react';

import type { BarChartBarInfo, BarChartDatum, BarChartMode, BarChartSeries } from '../../../bar-chart/bar-chart-types';
import { BarChart } from '../../../bar-chart/BarChart';
import type { ChartComponentProps, ChartType } from '../../report-definition-types';
import { animationProps, colorProps, definedNumber, legendProps, solidMarker, type ReportChartProps } from './chart-common';
import { buildCategories, paletteColor, resolveSeries } from './chart-data';
import { axisFormatter, chartLocale, valueFormatter } from './chart-format';

function barMode(type: ChartType, p: ChartComponentProps): BarChartMode {
    const mode = p.stackMode ?? (type === 'chart-stacked-bar' ? 'stacked' : 'none');
    return mode === 'none' ? 'grouped' : mode;
}

export const ReportBarChart: React.FC<ReportChartProps> = ({ type, p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const horizontal = type === 'chart-horizontal-bar';
    const valueAxis = horizontal ? p.xAxis : p.yAxis;
    const categoryAxis = horizontal ? p.yAxis : p.xAxis;

    const resolvedSeries = useMemo(() => resolveSeries(rows, p), [rows, p]);
    const categories = useMemo(() => buildCategories(rows, p, resolvedSeries, p.xAxisField?.trim() ?? '', locale), [rows, p, resolvedSeries, locale]);

    const series = useMemo<BarChartSeries[]>(
        () =>
            resolvedSeries.map((s) => {
                const c = s.config;
                return {
                    key: s.key,
                    label: s.label,
                    color: s.color,
                    type: c?.kind ?? 'bar',
                    axis: c?.axis ?? 'primary',
                    curve: c?.curve ?? p.curve,
                    lineWidth: c?.lineWidth ?? p.lineWidth,
                    dashed: (c?.lineStyle ?? p.lineStyle ?? 'solid') !== 'solid',
                    marker: solidMarker(c?.marker ?? p.markerShape),
                    markerSize: p.markerSize,
                    area: c?.area,
                    connectNulls: p.connectNulls,
                };
            }),
        [resolvedSeries, p.curve, p.lineWidth, p.lineStyle, p.markerShape, p.markerSize, p.connectNulls],
    );

    const data = useMemo<BarChartDatum[]>(
        () =>
            categories.map((c, i) => ({
                key: c.key,
                label: c.label,
                values: c.values,
                color: p.colorByCategory ? paletteColor(p, i) : undefined,
            })),
        [categories, p],
    );

    const formatValue = useMemo(() => valueFormatter(p), [p]);
    const formatTick = useMemo(() => axisFormatter(valueAxis, p), [valueAxis, p]);
    const formatSecondaryTick = useMemo(() => axisFormatter(p.secondaryAxis, p), [p]);

    const handleBarClick = useCallback(
        (info: BarChartBarInfo) => {
            if (!onDrill) return;
            const category = categories[info.datumIndex];
            const row = category?.rows[info.series.key];
            if (row) onDrill(row);
        },
        [onDrill, categories],
    );

    const referenceLines = useMemo(
        () => (p.referenceLines ?? []).filter((r) => Number.isFinite(r.value)).map((r) => ({ value: r.value, label: r.label, color: r.color, dashed: (r.lineStyle ?? 'dashed') !== 'solid' })),
        [p.referenceLines],
    );

    const tooltipEnabled = p.tooltipEnabled ?? true;

    return (
        <BarChart
            data={data}
            series={series}
            orientation={horizontal ? 'horizontal' : 'vertical'}
            mode={barMode(type, p)}
            height={height}
            barRadius={definedNumber(p.barRadius)}
            barBorderWidth={definedNumber(p.barBorderWidth)}
            barBorderColor={p.barBorderColor || undefined}
            barGap={definedNumber(p.barGap)}
            groupGap={definedNumber(p.groupGap)}
            maxBarSize={definedNumber(p.maxBarSize)}
            barFill={p.barFill ?? 'solid'}
            showBarBackground={p.showBarBackground ?? false}
            colorBy={p.colorByCategory ? 'category' : 'series'}
            categoryLabelRotation={categoryAxis?.labelRotation ?? 'auto'}
            valueAxisLabel={valueAxis?.title || undefined}
            categoryAxisLabel={categoryAxis?.title || undefined}
            secondaryAxisLabel={p.secondaryAxis?.title || undefined}
            min={definedNumber(valueAxis?.min)}
            max={definedNumber(valueAxis?.max)}
            secondaryMin={definedNumber(p.secondaryAxis?.min)}
            secondaryMax={definedNumber(p.secondaryAxis?.max)}
            tickCount={definedNumber(valueAxis?.tickCount)}
            showGrid={valueAxis?.gridDisplay ?? true}
            showCategoryGrid={categoryAxis?.gridDisplay ?? false}
            gridStyle={p.gridStyle ?? 'solid'}
            showValueAxis={valueAxis?.display ?? true}
            showCategoryAxis={categoryAxis?.display ?? true}
            axisFontSize={definedNumber(p.axisFontSize)}
            showValues={p.showDataLabels ?? false}
            valueLabelPosition={p.barLabelPosition ?? 'outside'}
            {...colorProps(p)}
            {...legendProps(p, exportMode)}
            {...animationProps(p, exportMode)}
            referenceLines={referenceLines}
            tooltipMode={tooltipEnabled ? (p.tooltipMode === 'single' ? 'bar' : 'category') : 'none'}
            tooltipShowTotal={p.tooltipShowTotal ?? false}
            formatValue={formatValue}
            formatLabel={formatValue}
            formatTick={formatTick}
            formatSecondaryTick={formatSecondaryTick}
            onBarClick={onDrill ? handleBarClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
