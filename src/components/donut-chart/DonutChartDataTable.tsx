import React, { memo } from 'react';

import type { SliceNode } from './donut-chart-data';
import type { DonutChartSliceInfo } from './donut-chart-types';

interface DonutChartDataTableProps {
    caption: string;
    rings: SliceNode[][];
    formatValue: (value: number, info?: DonutChartSliceInfo) => string;
    formatShare: (share: number, info?: DonutChartSliceInfo) => string;
    missingText: string;
}

const DonutChartDataTableBase: React.FC<DonutChartDataTableProps> = ({ caption, rings, formatValue, formatShare, missingText }) => {
    const [main, children] = rings;
    if (!main.length) return null;
    return (
        <div className="eui-visually-hidden">
            <table>
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Slice</th>
                        <th scope="col">Value</th>
                        <th scope="col">Share</th>
                    </tr>
                </thead>
                <tbody>
                    {main.map((node) => (
                        <React.Fragment key={node.key}>
                            <tr>
                                <th scope="row">{node.info.datum.label}</th>
                                <td>{node.missing ? missingText : formatValue(node.info.value, node.info)}</td>
                                <td>{node.missing ? missingText : formatShare(node.info.share, node.info)}</td>
                            </tr>
                            {children
                                .filter((child) => child.parentKey === node.key)
                                .map((child) => (
                                    <tr key={child.key}>
                                        <th scope="row">{`${node.info.datum.label}: ${child.info.datum.label}`}</th>
                                        <td>{child.missing ? missingText : formatValue(child.info.value, child.info)}</td>
                                        <td>{child.missing ? missingText : formatShare(child.info.share, child.info)}</td>
                                    </tr>
                                ))}
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const DonutChartDataTable = memo(DonutChartDataTableBase);

export { DonutChartDataTable };
