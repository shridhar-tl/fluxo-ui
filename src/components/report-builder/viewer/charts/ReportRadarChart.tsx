import React, { useCallback, useMemo } from 'react';

import type { RadarChartAxisInfo, RadarChartDatum, RadarChartPointInfo, RadarChartSeries } from '../../../radar-chart/radar-chart-types';
import { RadarChart } from '../../../radar-chart/RadarChart';
import { animationProps, colorProps, definedNumber, legendProps, type ReportChartProps } from './chart-common';
import { buildCategories, resolveSeries } from './chart-data';
import { axisFormatter, chartLocale, valueFormatter } from './chart-format';

export const ReportRadarChart: React.FC<ReportChartProps> = ({ p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const categoryField = p.labelField?.trim() || p.xAxisField?.trim() || '';

    const resolvedSeries = useMemo(() => resolveSeries(rows, p), [rows, p]);
    const categories = useMemo(() => buildCategories(rows, p, resolvedSeries, categoryField, locale), [rows, p, resolvedSeries, categoryField, locale]);

    const series = useMemo<RadarChartSeries[]>(
        () =>
            resolvedSeries.map((s) => {
                const c = s.config;
                return {
                    key: s.key,
                    label: s.label,
                    color: s.color,
                    lineWidth: c?.lineWidth,
                    lineStyle: c?.lineStyle,
                    curve: c?.curve === 'smooth' ? 'smooth' : c?.curve ? 'linear' : undefined,
                    marker: c?.marker,
                };
            }),
        [resolvedSeries],
    );

    const data = useMemo<RadarChartDatum[]>(() => categories.map((c) => ({ key: c.key, label: c.label, values: c.values })), [categories]);

    const formatValue = useMemo(() => valueFormatter(p), [p]);
    const formatTick = useMemo(() => axisFormatter(p.rAxis, p), [p]);

    const drillAt = useCallback(
        (datumIndex: number, seriesKey: string | undefined) => {
            if (!onDrill) return;
            const category = categories[datumIndex];
            const key = seriesKey ?? resolvedSeries[0]?.key;
            const row = category && key ? category.rows[key] : undefined;
            if (row) onDrill(row);
        },
        [onDrill, categories, resolvedSeries],
    );

    const handlePointClick = useCallback((info: RadarChartPointInfo) => drillAt(info.datumIndex, info.series.key), [drillAt]);
    const handleAxisClick = useCallback((info: RadarChartAxisInfo) => drillAt(info.datumIndex, info.point?.series.key), [drillAt]);

    const referenceRings = useMemo(
        () => (p.referenceLines ?? []).filter((r) => Number.isFinite(r.value)).map((r) => ({ value: r.value, label: r.label, color: r.color, lineStyle: r.lineStyle ?? 'dashed' })),
        [p.referenceLines],
    );

    const tooltipEnabled = p.tooltipEnabled ?? true;
    const minValue = definedNumber(p.rAxis?.min);

    return (
        <RadarChart
            data={data}
            series={series}
            height={height}
            shape={p.radarShape ?? 'polygon'}
            curve={p.curve === 'smooth' ? 'smooth' : 'linear'}
            startAngle={definedNumber(p.startAngle)}
            min={minValue ?? (p.rAxis?.beginAtZero === false ? undefined : 0)}
            max={definedNumber(p.rAxis?.max)}
            tickCount={definedNumber(p.rAxis?.tickCount)}
            showGrid={p.rAxis?.gridDisplay ?? true}
            gridStyle={p.gridStyle ?? 'solid'}
            showTickLabels={p.rAxis?.display ?? true}
            fill={p.radarFill ?? true}
            fillOpacity={definedNumber(p.fillOpacity)}
            lineWidth={definedNumber(p.lineWidth)}
            lineStyle={p.lineStyle ?? 'solid'}
            markers={p.markers ?? 'always'}
            markerShape={p.markerShape ?? 'circle'}
            markerSize={definedNumber(p.markerSize)}
            valueLabels={p.showDataLabels ?? false}
            referenceRings={referenceRings}
            {...colorProps(p)}
            {...legendProps(p, exportMode)}
            {...animationProps(p, exportMode)}
            tooltipMode={tooltipEnabled ? (p.tooltipMode === 'single' ? 'point' : 'axis') : 'none'}
            formatValue={formatValue}
            formatLabel={formatValue}
            formatTick={formatTick}
            onPointClick={onDrill ? handlePointClick : undefined}
            onAxisClick={onDrill ? handleAxisClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
