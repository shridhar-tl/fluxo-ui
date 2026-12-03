import React, { memo } from 'react';

import type { VisibleSeries } from './bar-chart-layout';
import { sanitizeValue } from './bar-chart-scale';
import type { BarChartBarInfo, BarChartDatum } from './bar-chart-types';

interface BarChartDataTableProps {
    caption: string;
    data: BarChartDatum[];
    series: VisibleSeries[];
    formatValue: (value: number, info?: BarChartBarInfo) => string;
    missingText: string;
}

const BarChartDataTableBase: React.FC<BarChartDataTableProps> = ({ caption, data, series, formatValue, missingText }) => (
    <div className="eui-visually-hidden">
        <table>
            <caption>{caption}</caption>
            <thead>
                <tr>
                    <th scope="col">Category</th>
                    {series.map(({ series: s, index }) => (
                        <th key={`${s.key}-${index}`} scope="col">
                            {s.label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {data.map((datum, datumIndex) => (
                    <tr key={`${datum.key ?? 'c'}-${datumIndex}`}>
                        <th scope="row">{datum.label}</th>
                        {series.map(({ series: s, index }) => {
                            const value = sanitizeValue(datum.values[s.key]);
                            return <td key={`${s.key}-${index}`}>{value === null ? missingText : formatValue(value, { datum, datumIndex, series: s, value, share: null })}</td>;
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const BarChartDataTable = memo(BarChartDataTableBase);

export { BarChartDataTable };
