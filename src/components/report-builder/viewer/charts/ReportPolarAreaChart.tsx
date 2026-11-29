import React, { useCallback, useMemo } from 'react';

import type { PolarAreaChartDatum, PolarAreaChartLabelContent, PolarAreaChartWedgeInfo } from '../../../polar-area-chart/polar-area-chart-types';
import { PolarAreaChart } from '../../../polar-area-chart/PolarAreaChart';
import type { ChartSliceLabelContent } from '../../report-definition-types';
import { animationProps, colorProps, definedNumber, legendProps, type ReportChartProps } from './chart-common';
import { buildSlices, paletteColor } from './chart-data';
import { axisFormatter, chartLocale, valueFormatter } from './chart-format';

const labelContentMap: Record<ChartSliceLabelContent, PolarAreaChartLabelContent> = {
    value: 'value',
    percent: 'percent',
    label: 'label',
    'label-value': 'label-value',
    'label-percent': 'label-value',
};

export const ReportPolarAreaChart: React.FC<ReportChartProps> = ({ p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const slices = useMemo(() => buildSlices(rows, p, locale), [rows, p, locale]);
    const data = useMemo<PolarAreaChartDatum[]>(() => slices.map((s, i) => ({ key: s.key, label: s.label, value: s.value, color: paletteColor(p, i) })), [slices, p]);

    const formatValue = useMemo(() => valueFormatter(p), [p]);
    const formatTick = useMemo(() => axisFormatter(p.rAxis, p), [p]);

    const handleWedgeClick = useCallback(
        (info: PolarAreaChartWedgeInfo) => {
            if (!onDrill) return;
            const slice = slices[info.datumIndex];
            if (slice) onDrill(slice.row);
        },
        [onDrill, slices],
    );

    const referenceRings = useMemo(
        () => (p.referenceLines ?? []).filter((r) => Number.isFinite(r.value)).map((r) => ({ value: r.value, label: r.label, color: r.color, lineStyle: r.lineStyle ?? 'dashed' })),
        [p.referenceLines],
    );

    return (
        <PolarAreaChart
            data={data}
            height={height}
            startAngle={definedNumber(p.startAngle)}
            padAngle={definedNumber(p.padAngle)}
            cornerRadius={definedNumber(p.cornerRadius)}
            max={definedNumber(p.rAxis?.max)}
            tickCount={definedNumber(p.rAxis?.tickCount)}
            fillOpacity={definedNumber(p.fillOpacity)}
            showGrid={p.rAxis?.gridDisplay ?? true}
            gridStyle={p.gridStyle ?? 'solid'}
            showTickLabels={p.rAxis?.display ?? true}
            showCategoryLabels
            valueLabels={p.showDataLabels ?? false}
            labelContent={labelContentMap[p.sliceLabelContent ?? 'value']}
            referenceRings={referenceRings}
            {...colorProps(p)}
            legendValue={p.legendValue ?? 'none'}
            {...legendProps(p, exportMode)}
            legendPosition={p.legendPosition ?? 'bottom'}
            {...animationProps(p, exportMode)}
            showTooltip={p.tooltipEnabled ?? true}
            formatValue={formatValue}
            formatTick={formatTick}
            onWedgeClick={onDrill ? handleWedgeClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
