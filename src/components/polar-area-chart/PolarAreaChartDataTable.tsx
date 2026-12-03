import React, { memo } from 'react';

import type { WedgeNode } from './polar-area-chart-data';
import type { PolarAreaChartSeries, PolarAreaChartWedgeInfo } from './polar-area-chart-types';

interface PolarAreaChartDataTableProps {
    caption: string;
    nodes: WedgeNode[];
    series: PolarAreaChartSeries[] | null;
    formatValue: (value: number, info?: PolarAreaChartWedgeInfo) => string;
    formatShare: (share: number, info?: PolarAreaChartWedgeInfo) => string;
    missingText: string;
}

const PolarAreaChartDataTableBase: React.FC<PolarAreaChartDataTableProps> = ({ caption, nodes, series, formatValue, formatShare, missingText }) => {
    if (!nodes.length) return null;
    const categories: WedgeNode[][] = [];
    nodes.forEach((node) => {
        const group = categories[node.position];
        if (group) group.push(node);
        else categories[node.position] = [node];
    });
    return (
        <div className="eui-visually-hidden">
            <table>
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Category</th>
                        {series ? (
                            <>
                                {series.map((s) => (
                                    <th key={s.key} scope="col">
                                        {s.label}
                                    </th>
                                ))}
                                <th scope="col">Total</th>
                            </>
                        ) : (
                            <>
                                <th scope="col">Value</th>
                                <th scope="col">Share</th>
                            </>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {categories.map((group) => {
                        const first = group[0];
                        return (
                            <tr key={first.categoryKey}>
                                <th scope="row">{first.info.datum.label}</th>
                                {series ? (
                                    <>
                                        {series.map((s) => {
                                            const node = group.find((n) => n.seriesKey === s.key);
                                            return <td key={s.key}>{!node || node.missing ? missingText : formatValue(node.info.value, node.info)}</td>;
                                        })}
                                        <td>{formatValue(first.info.total)}</td>
                                    </>
                                ) : (
                                    <>
                                        <td>{first.missing ? missingText : formatValue(first.info.value, first.info)}</td>
                                        <td>{first.missing ? missingText : formatShare(first.info.share, first.info)}</td>
                                    </>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

const PolarAreaChartDataTable = memo(PolarAreaChartDataTableBase);

export { PolarAreaChartDataTable };
