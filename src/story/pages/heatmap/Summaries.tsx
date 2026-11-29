import React from 'react';

import { Heatmap } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { months, regions, sales } from './heatmap-story-data';

const formatCurrency = (value: number) => `$${value >= 1000 ? `${(value / 1000).toFixed(1)}M` : `${Math.round(value)}k`}`;

const code = `<Heatmap
    data={sales}
    xLabels={months}
    yLabels={regions}
    scheme="success"
    rowSummary="sum"
    columnSummary="avg"
    summaryLabel="Total / Avg"
    formatValue={formatCurrency}
    xAxisTitle="Month"
    yAxisTitle="Region"
    xAxisPosition="bottom"
    cellHeight={28}
    showValues
/>`;

const Summaries: React.FC = () => (
    <>
        <ComponentDemo
            title="Totals, Averages & Axis Titles"
            description="rowSummary and columnSummary add a total column and an average row, plus a grand total in the corner. Axis titles label each dimension."
        >
            <div style={{ width: '100%' }}>
                <Heatmap
                    data={sales}
                    xLabels={months}
                    yLabels={regions}
                    scheme="success"
                    rowSummary="sum"
                    columnSummary="avg"
                    summaryLabel="Total / Avg"
                    formatValue={formatCurrency}
                    xAxisTitle="Month"
                    yAxisTitle="Region"
                    xAxisPosition="bottom"
                    cellHeight={28}
                    minCellSize={40}
                    showValues
                    valueLabel="revenue"
                    legendPosition="top"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Summaries;
