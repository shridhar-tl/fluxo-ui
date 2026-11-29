import React from 'react';

import { ScatterChart } from '../../../components';
import type { ScatterChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { bodySeries, cardGridStyle, cardStyle, cardTitleStyle } from './scatter-chart-story-data';

const gappySeries: ScatterChartSeries[] = [
    {
        key: 'gaps',
        label: 'Values with gaps',
        showLine: true,
        data: [
            { x: 1, y: 4 },
            { x: 2, y: null },
            { x: null, y: 7 },
            { x: 3, y: Number.NaN },
            { x: 4, y: 6 },
            { x: 5, y: 9 },
        ],
    },
];

const singleSeries: ScatterChartSeries[] = [{ key: 'one', label: 'One point', trendline: 'linear', data: [{ label: 'Only point', x: 42, y: 17 }] }];

const identicalSeries: ScatterChartSeries[] = [
    {
        key: 'same',
        label: 'Identical points',
        data: Array.from({ length: 5 }, () => ({ x: 10, y: 10 })),
    },
];

const logSkipSeries: ScatterChartSeries[] = [
    {
        key: 'log',
        label: 'Includes zero and negatives',
        data: [
            { x: -4, y: 3 },
            { x: 0, y: 8 },
            { x: 1, y: 2 },
            { x: 10, y: 30 },
            { x: 100, y: 120 },
            { x: 1000, y: 900 },
        ],
    },
];

const hugeSeries: ScatterChartSeries[] = [
    {
        key: 'huge',
        label: 'Very large values',
        data: [
            { x: 1.2e9, y: 4.5e12 },
            { x: 3.4e9, y: 8.1e12 },
            { x: 7.9e9, y: 2.2e13 },
        ],
    },
];

const zeroSizeSeries: ScatterChartSeries[] = [
    {
        key: 'sizes',
        label: 'Zero and equal sizes',
        data: [
            { x: 1, y: 1, size: 0 },
            { x: 2, y: 3, size: 5 },
            { x: 3, y: 2, size: 5 },
            { x: 4, y: 4, size: 5 },
        ],
    },
];

const code = `<ScatterChart series={[{ key: 'gaps', label: 'Gaps', data: [{ x: 1, y: 4 }, { x: 2, y: null }] }]} />

<ScatterChart series={series} xScale="log" />

<ScatterChart series={[]} emptyMessage="No measurements yet" />`;

const examples: { title: string; node: React.ReactNode }[] = [
    { title: 'Missing and non-finite values', node: <ScatterChart series={gappySeries} height={220} ariaLabel="Values with gaps" /> },
    { title: 'A single point with a trend line', node: <ScatterChart series={singleSeries} valueLabels height={220} ariaLabel="One point" /> },
    { title: 'Identical points', node: <ScatterChart series={identicalSeries} height={220} ariaLabel="Five identical points" /> },
    { title: 'Zero and negative x on a log axis', node: <ScatterChart series={logSkipSeries} xScale="log" yScale="log" height={220} ariaLabel="Log axes skipping invalid values" /> },
    { title: 'Very large values', node: <ScatterChart series={hugeSeries} height={220} ariaLabel="Very large values" /> },
    { title: 'Zero and equal bubble sizes', node: <ScatterChart series={zeroSizeSeries} showSizeLegend={false} height={220} ariaLabel="Zero and equal sizes" /> },
    { title: 'Small container', node: <ScatterChart series={bodySeries} height={140} showLegend={false} ariaLabel="Height and weight, small" /> },
    { title: 'Empty data', node: <ScatterChart series={[]} emptyMessage="No measurements yet" height={200} /> },
    {
        title: 'All series hidden',
        node: <ScatterChart series={bodySeries} defaultHiddenSeries={bodySeries.map((s) => s.key)} height={200} ariaLabel="Height and weight with every series hidden" />,
    },
];

const EdgeCases: React.FC = () => (
    <>
        <ComponentDemo
            title="Edge Cases"
            description="Missing and non-finite values are skipped, a single or repeated point gets a sensible range, values a log axis cannot show are left out, and empty data shows a message. Hide every series from the legend and show them again from the same legend."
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
