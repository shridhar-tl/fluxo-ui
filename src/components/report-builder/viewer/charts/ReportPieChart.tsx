import React, { useCallback, useMemo } from 'react';

import type { DonutChartDatum, DonutChartSliceInfo } from '../../../donut-chart/donut-chart-types';
import { DonutChart } from '../../../donut-chart/DonutChart';
import { animationProps, definedNumber, legendProps, type ReportChartProps } from './chart-common';
import { buildSlices, paletteColor } from './chart-data';
import { chartLocale, valueFormatter } from './chart-format';

const defaultDonutHole = 60;

export const ReportPieChart: React.FC<ReportChartProps> = ({ type, p, rows, label, height, loading, exportMode, onDrill }) => {
    const locale = chartLocale(p);
    const donut = type === 'chart-donut';
    const slices = useMemo(() => buildSlices(rows, p, locale), [rows, p, locale]);

    const data = useMemo<DonutChartDatum[]>(() => slices.map((s, i) => ({ key: s.key, label: s.label, value: s.value, color: paletteColor(p, i) })), [slices, p]);

    const formatValue = useMemo(() => valueFormatter(p), [p]);

    const handleSliceClick = useCallback(
        (info: DonutChartSliceInfo) => {
            if (!onDrill) return;
            const slice = slices.find((s) => s.key === info.key || s.key === info.datum.key);
            if (slice) onDrill(slice.row);
        },
        [onDrill, slices],
    );

    const hole = donut ? Math.max(10, Math.min(90, p.innerRadius ?? defaultDonutHole)) / 100 : 0;
    const startAngle = definedNumber(p.startAngle) ?? 0;
    const threshold = definedNumber(p.groupThreshold);

    return (
        <DonutChart
            data={data}
            height={height}
            innerRadius={hole}
            startAngle={startAngle}
            endAngle={startAngle + 360}
            padAngle={definedNumber(p.padAngle)}
            cornerRadius={definedNumber(p.cornerRadius)}
            sort="none"
            groupThreshold={threshold !== undefined && threshold > 0 ? threshold : undefined}
            otherLabel={p.otherLabel || undefined}
            labelPosition={p.showDataLabels ? (p.sliceLabelPosition ?? 'auto') : 'none'}
            labelContent={p.sliceLabelContent ?? 'percent'}
            labelColor={p.dataLabelColor || undefined}
            centerContent={donut && (p.showCenterTotal ?? true) ? 'total' : 'none'}
            centerLabel={p.centerLabel || undefined}
            legendValue={p.legendValue ?? 'none'}
            {...legendProps(p, exportMode)}
            legendPosition={p.legendPosition ?? 'bottom'}
            {...animationProps(p, exportMode)}
            showTooltip={p.tooltipEnabled ?? true}
            formatValue={formatValue}
            onSliceClick={onDrill ? handleSliceClick : undefined}
            loading={loading}
            emptyMessage="No data to display"
            locale={locale}
            ariaLabel={label}
        />
    );
};
