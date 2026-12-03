import React, { memo } from 'react';

import type { PreparedSeries } from './scatter-chart-data';
import type { ScatterChartPointInfo } from './scatter-chart-types';

interface ScatterChartDataTableProps {
    caption: string;
    series: PreparedSeries[];
    limit: number;
    xHeader: string;
    yHeader: string;
    sizeHeader: string | null;
    formatX: (value: number, info?: ScatterChartPointInfo) => string;
    formatY: (value: number, info?: ScatterChartPointInfo) => string;
    formatSize: (value: number, info?: ScatterChartPointInfo) => string;
}

interface TableRow {
    series: PreparedSeries;
    point: PreparedSeries['points'][number];
}

const collectRows = (series: PreparedSeries[], limit: number): TableRow[] => {
    const rows: TableRow[] = [];
    for (const s of series) {
        for (const i of s.order) {
            if (rows.length >= limit) return rows;
            rows.push({ series: s, point: s.points[i] });
        }
    }
    return rows;
};

const ScatterChartDataTableBase: React.FC<ScatterChartDataTableProps> = ({ caption, series, limit, xHeader, yHeader, sizeHeader, formatX, formatY, formatSize }) => {
    const total = series.reduce((acc, s) => acc + s.points.length, 0);
    const rows = collectRows(series, Math.max(0, Math.floor(limit)));
    const count = rows.length;
    if (!count) return null;
    const withLabels = series.some((s) => s.points.some((p) => p.info.point.label !== undefined));
    return (
        <div className="eui-visually-hidden">
            <table>
                <caption>{count < total ? `${caption}. Showing the first ${count} of ${total} points; use the arrow keys on the chart to read every point.` : caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Series</th>
                        {withLabels && <th scope="col">Label</th>}
                        <th scope="col">{xHeader}</th>
                        <th scope="col">{yHeader}</th>
                        {sizeHeader && <th scope="col">{sizeHeader}</th>}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ series: s, point: p }) => (
                        <tr key={p.id}>
                            <th scope="row">{s.series.label}</th>
                            {withLabels && <td>{p.info.point.label ?? ''}</td>}
                            <td>{formatX(p.x, p.info)}</td>
                            <td>{formatY(p.y, p.info)}</td>
                            {sizeHeader && <td>{p.size === null ? '' : formatSize(p.size, p.info)}</td>}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ScatterChartDataTable = memo(ScatterChartDataTableBase);

export { ScatterChartDataTable };
