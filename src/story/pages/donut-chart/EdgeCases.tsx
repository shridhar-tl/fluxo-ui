import React from 'react';

import { DonutChart } from '../../../components';
import type { DonutChartDatum } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle } from './donut-chart-story-data';

const singleSlice: DonutChartDatum[] = [{ label: 'Completed', value: 42 }];
const tinySlices: DonutChartDatum[] = [
    { label: 'Main', value: 9900 },
    { label: 'Tiny A', value: 40 },
    { label: 'Tiny B', value: 30 },
    { label: 'Tiny C', value: 20 },
    { label: 'Tiny D', value: 10 },
];
const missingValues: DonutChartDatum[] = [
    { label: 'Valid', value: 30 },
    { label: 'Null', value: null },
    { label: 'Negative', value: -12 },
    { label: 'Zero', value: 0 },
    { label: 'Also valid', value: 20 },
];
const longLabels: DonutChartDatum[] = [
    { label: 'Enterprise customers in North America', value: 48 },
    { label: 'Small and medium businesses in Europe', value: 32 },
    { label: 'Public sector organisations worldwide', value: 20 },
];

const code = `<DonutChart data={[{ label: 'Completed', value: 42 }]} />
<DonutChart data={[]} emptyMessage="No sales yet" />
<DonutChart data={[{ label: 'Valid', value: 30 }, { label: 'Null', value: null }, { label: 'Negative', value: -12 }]} />`;

const EdgeCases: React.FC = () => (
    <>
        <ComponentDemo
            title="Edge Cases"
            description="A single slice draws a full ring, tiny slices still get labels outside, missing, zero and negative values draw nothing, long labels wrap in the legend and are shortened around the chart, and an empty data set shows a message."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Single slice</span>
                    <DonutChart data={singleSlice} height={200} showLegend={false} ariaLabel="One slice" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>One dominant slice</span>
                    <DonutChart data={tinySlices} height={220} labelContent="label-percent" showLegend={false} ariaLabel="One dominant slice and four tiny ones" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Missing and negative values</span>
                    <DonutChart data={missingValues} height={200} legendPosition="bottom" ariaLabel="Mixed valid and missing values" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Long labels</span>
                    <DonutChart data={longLabels} height={220} labelPosition="outside" labelContent="label" legendPosition="bottom" ariaLabel="Revenue by segment" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>No data</span>
                    <DonutChart data={[]} height={200} emptyMessage="No sales yet" ariaLabel="Sales by region" />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default EdgeCases;
