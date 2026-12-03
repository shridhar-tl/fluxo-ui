import React, { memo } from 'react';

import type { PreparedData, PreparedSeries } from './line-chart-data';
import type { LineChartPointInfo } from './line-chart-types';

interface LineChartDataTableProps {
    caption: string;
    prepared: PreparedData;
    series: PreparedSeries[];
    data: LineChartPointInfo['datum'][];
    limit: number;
    xHeader: string;
    formatTitle: (position: number) => string;
    formatValue: (value: number, info?: LineChartPointInfo) => string;
    missingText: string;
}

const LineChartDataTableBase: React.FC<LineChartDataTableProps> = ({ caption, prepared, series, data, limit, xHeader, formatTitle, formatValue, missingText }) => {
    const count = Math.min(prepared.xs.length, Math.max(0, Math.floor(limit)));
    if (!count) return null;
    const rows: number[] = [];
    for (let i = 0; i < count; i++) rows.push(i);
    const truncated = count < prepared.xs.length;
    return (
        <div className="eui-visually-hidden">
            <table>
                <caption>{truncated ? `${caption}. Showing the first ${count} of ${prepared.xs.length} rows; use the arrow keys on the chart to read every point.` : caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">{xHeader}</th>
                        {series.map((s) => (
                            <th key={`${s.series.key}-${s.index}`} scope="col">
                                {s.series.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((position) => {
                        const datumIndex = prepared.order[position];
                        const datum = data[datumIndex];
                        return (
                            <tr key={`${datum.key ?? 'r'}-${datumIndex}`}>
                                <th scope="row">{formatTitle(position)}</th>
                                {series.map((s) => {
                                    const value = s.values[position];
                                    return (
                                        <td key={`${s.series.key}-${s.index}`}>
                                            {Number.isNaN(value) ? missingText : formatValue(value, { datum, datumIndex, series: s.series, value, share: null })}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

const LineChartDataTable = memo(LineChartDataTableBase);

export { LineChartDataTable };
