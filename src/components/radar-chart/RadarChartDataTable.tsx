import React, { memo } from 'react';

import type { RadarChartDatum, RadarChartPointInfo, RadarChartSeries } from './radar-chart-types';

interface RadarChartDataTableProps {
    caption: string;
    data: RadarChartDatum[];
    series: RadarChartSeries[];
    ratios: number[][];
    axisLabel: (datum: RadarChartDatum, index: number) => string;
    formatValue: (value: number, info?: RadarChartPointInfo) => string;
    missingText: string;
}

const RadarChartDataTableBase: React.FC<RadarChartDataTableProps> = ({ caption, data, series, ratios, axisLabel, formatValue, missingText }) => {
    if (!data.length || !series.length) return null;
    return (
        <div className="eui-visually-hidden">
            <table>
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Axis</th>
                        {series.map((s) => (
                            <th key={s.key} scope="col">
                                {s.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((datum, datumIndex) => (
                        <tr key={`${datum.key ?? 'axis'}-${datumIndex}`}>
                            <th scope="row">{axisLabel(datum, datumIndex)}</th>
                            {series.map((s, j) => {
                                const value = datum.values[s.key];
                                return (
                                    <td key={s.key}>
                                        {typeof value === 'number' && Number.isFinite(value)
                                            ? formatValue(value, { datum, datumIndex, series: s, value, ratio: ratios[j]?.[datumIndex] ?? 0 })
                                            : missingText}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const RadarChartDataTable = memo(RadarChartDataTableBase);

export { RadarChartDataTable };
