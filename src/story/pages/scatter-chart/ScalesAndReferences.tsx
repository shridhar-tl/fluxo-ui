import React from 'react';

import { ScatterChart } from '../../../components';
import type { ScatterChartReferenceBand, ScatterChartReferenceLine, ScatterChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, projectSeries } from './scatter-chart-story-data';

const quadrantX: ScatterChartReferenceLine[] = [{ value: 5, color: 'default', lineStyle: 'solid' }];
const quadrantY: ScatterChartReferenceLine[] = [{ value: 5, color: 'default', lineStyle: 'solid' }];
const quickWins: ScatterChartReferenceBand[] = [{ from: 5, to: 10, label: 'High impact', color: 'success' }];
const lowEffort: ScatterChartReferenceBand[] = [{ from: 5, to: 10, label: 'Low effort', color: 'info' }];

const animalSeries: ScatterChartSeries[] = [
    {
        key: 'mammals',
        label: 'Mammals',
        data: [
            { label: 'Mouse', x: 0.02, y: 0.4 },
            { label: 'Rat', x: 0.3, y: 2 },
            { label: 'Cat', x: 4, y: 26 },
            { label: 'Dog', x: 25, y: 72 },
            { label: 'Human', x: 65, y: 1350 },
            { label: 'Horse', x: 520, y: 655 },
            { label: 'Cow', x: 600, y: 440 },
            { label: 'Elephant', x: 5000, y: 4600 },
            { label: 'Blue whale', x: 140000, y: 6900 },
        ],
    },
];

const sensorSeries: ScatterChartSeries[] = [
    {
        key: 'readings',
        label: 'Readings',
        data: [
            { x: 12, y: 21.2 },
            { x: 18, y: 22.8 },
            { x: 25, y: 23.1 },
            { x: 33, y: 25.9 },
            { x: 41, y: 26.4 },
            { x: 48, y: 28.1 },
            { x: 57, y: 31.6 },
            { x: 66, y: 29.8 },
        ],
    },
];

const limits: ScatterChartReferenceLine[] = [
    { value: 30, label: 'Upper limit', color: 'danger' },
    { value: 20, label: 'Lower limit', color: 'info', lineStyle: 'dotted' },
];
const okBand: ScatterChartReferenceBand[] = [{ from: 22, to: 28, label: 'Comfort', color: 'success' }];
const shift: ScatterChartReferenceLine[] = [{ value: 45, label: 'Shift change', color: 'warning' }];

const formatImpact = (value: number) => `${value}/10`;

const code = `<ScatterChart
    series={projects}
    xMin={0}
    xMax={10}
    yMin={0}
    yMax={10}
    xReferenceLines={[{ value: 5, lineStyle: 'solid' }]}
    referenceLines={[{ value: 5, lineStyle: 'solid' }]}
    referenceBands={[{ from: 5, to: 10, label: 'High impact', color: 'success' }]}
    xReferenceBands={[{ from: 5, to: 10, label: 'Low effort', color: 'info' }]}
/>

<ScatterChart series={animals} xScale="log" yScale="log" />

<ScatterChart series={readings} yIncludeZero referenceLines={limits} referenceBands={comfort} xReferenceLines={shifts} />`;

const ScalesAndReferences: React.FC = () => (
    <>
        <ComponentDemo
            title="Ranges, Log Scales & References"
            description="Fix any end of either axis, switch an axis to a log scale for data that spans decades, and add horizontal or vertical reference lines and bands. Points keep their own colors when a point sets color."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Priority quadrants</span>
                    <ScatterChart
                        series={projectSeries}
                        xMin={0}
                        xMax={10}
                        yMin={0}
                        yMax={10}
                        markerSize={7}
                        xAxisLabel="Ease"
                        yAxisLabel="Impact"
                        formatX={formatImpact}
                        formatY={formatImpact}
                        xReferenceLines={quadrantX}
                        referenceLines={quadrantY}
                        referenceBands={quickWins}
                        xReferenceBands={lowEffort}
                        showZeroLines={false}
                        ariaLabel="Projects by ease and impact"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Log scale on both axes</span>
                    <ScatterChart
                        series={animalSeries}
                        xScale="log"
                        yScale="log"
                        valueLabels
                        xAxisLabel="Body mass (kg)"
                        yAxisLabel="Brain mass (g)"
                        ariaLabel="Body mass against brain mass"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Limits, bands and include zero</span>
                    <ScatterChart
                        series={sensorSeries}
                        yIncludeZero
                        xIncludeZero
                        referenceLines={limits}
                        referenceBands={okBand}
                        xReferenceLines={shift}
                        xAxisLabel="Minutes"
                        yAxisLabel="°C"
                        ariaLabel="Temperature readings"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ScalesAndReferences;
