import React from 'react';

import { PolarAreaChart } from '../../../components';
import type { PolarAreaChartDatum } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, channelData, monthData } from './polar-area-chart-story-data';

const gappyData: PolarAreaChartDatum[] = [
    { label: 'Alpha', value: 42 },
    { label: 'Beta', value: null },
    { label: 'Gamma', value: 18 },
    { label: 'Delta', value: -6 },
    { label: 'Epsilon', value: 30 },
];

const singleData: PolarAreaChartDatum[] = [{ label: 'Only category', value: 64 }];

const skewedData: PolarAreaChartDatum[] = [
    { label: 'Giant', value: 98000 },
    { label: 'Medium', value: 4200 },
    { label: 'Small', value: 380 },
    { label: 'Tiny', value: 12 },
];

const longLabelData: PolarAreaChartDatum[] = [
    { label: 'Customer satisfaction across all regions', value: 72 },
    { label: 'Net promoter score', value: 45 },
    { label: 'First response time under one hour', value: 66 },
    { label: 'Resolution on first contact', value: 83 },
    { label: 'Knowledge base coverage', value: 51 },
];

const manyData: PolarAreaChartDatum[] = Array.from({ length: 36 }, (_, i) => ({ label: `Day ${i + 1}`, value: Math.round(40 + 30 * Math.sin(i / 4) + (i % 5) * 4) }));

const code = `<PolarAreaChart data={[{ label: 'Beta', value: null }, { label: 'Delta', value: -6 }]} />

<PolarAreaChart data={skewed} scale="sqrt" />

<PolarAreaChart data={[]} emptyMessage="No visits recorded yet" />`;

const examples: { title: string; node: React.ReactNode }[] = [
    { title: 'Missing and negative values', node: <PolarAreaChart data={gappyData} showCategoryLabels showLegend={false} height={240} ariaLabel="Values with gaps" /> },
    { title: 'Single category', node: <PolarAreaChart data={singleData} valueLabels showLegend={false} height={240} ariaLabel="One category" /> },
    { title: 'Very skewed values on an area scale', node: <PolarAreaChart data={skewedData} scale="sqrt" valueLabels showLegend={false} height={240} ariaLabel="Skewed values" /> },
    { title: 'Long category labels', node: <PolarAreaChart data={longLabelData} showCategoryLabels showLegend={false} height={260} ariaLabel="Service metrics" /> },
    { title: '36 categories', node: <PolarAreaChart data={manyData} showCategoryLabels showLegend={false} height={280} ariaLabel="Value per day" /> },
    { title: 'Small container', node: <PolarAreaChart data={monthData} showCategoryLabels showLegend={false} height={160} ariaLabel="Orders by month, small" /> },
    { title: 'Empty data', node: <PolarAreaChart data={[]} emptyMessage="No visits recorded yet" height={200} /> },
    { title: 'All categories hidden', node: <PolarAreaChart data={channelData} defaultHiddenKeys={channelData.map((datum) => datum.key ?? '')} height={200} ariaLabel="Visits with every channel hidden" /> },
];

const EdgeCases: React.FC = () => (
    <>
        <ComponentDemo
            title="Edge Cases"
            description="Missing, null and negative values leave an empty slot, one category fills the circle, crowded labels are thinned, and empty data shows a message. Hide every category from the legend and show them again from the same legend."
        >
            <div style={cardGridStyle}>
                {examples.map((example) => (
                    <div key={example.title} style={cardStyle}>
                        <span style={cardTitleStyle}>{example.title}</span>
                        {example.node}
                    </div>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default EdgeCases;
