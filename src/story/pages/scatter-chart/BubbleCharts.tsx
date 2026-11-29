import React, { useState } from 'react';

import { ScatterChart } from '../../../charts';
import type { ScatterChartSizeScale } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, countrySeries } from './scatter-chart-story-data';

const sizeScaleItems = [
    { value: 'area', label: 'Area' },
    { value: 'radius', label: 'Radius' },
];
const rangeItems = [
    { value: 'small', label: '3 – 16px' },
    { value: 'medium', label: '4 – 28px' },
    { value: 'large', label: '6 – 40px' },
];
const ranges: Record<string, [number, number]> = { small: [3, 16], medium: [4, 28], large: [6, 40] };

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compactDollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 0 });
const formatGdp = (value: number) => dollars.format(value);
const formatGdpTick = (value: number) => compactDollars.format(value);
const formatPopulation = (value: number) => `${value.toLocaleString('en-US')} M`;
const formatYears = (value: number) => `${value} years`;

const code = `const series = [
    {
        key: 'asia',
        label: 'Asia',
        data: [
            { label: 'China', x: 12600, y: 78.2, size: 1412 },
            { label: 'India', x: 2410, y: 70.2, size: 1408 },
        ],
    },
];

<ScatterChart
    series={series}
    xScale="log"
    xAxisLabel="GDP per capita"
    yAxisLabel="Life expectancy"
    sizeLabel="Population"
    sizeScale="area"
    sizeRange={[4, 28]}
    valueLabels
    formatX={(value) => dollars.format(value)}
    formatSize={(value) => \`\${value} M\`}
/>`;

const BubbleCharts: React.FC = () => {
    const [sizeScale, setSizeScale] = useState<ScatterChartSizeScale>('area');
    const [range, setRange] = useState('medium');

    return (
        <>
            <ComponentDemo
                title="Bubble Chart"
                description="Give points a size to draw bubbles. With the area scale a bubble twice the value covers twice the area. Larger bubbles are drawn first so small ones stay visible, and the size legend shows reference bubbles."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Size scale</span>
                        <SelectButton items={sizeScaleItems} value={sizeScale} onChange={(event) => setSizeScale(event.value as ScatterChartSizeScale)} ariaLabel="Size scale" />
                        <span style={rowLabelStyle}>Bubble range</span>
                        <SelectButton items={rangeItems} value={range} onChange={(event) => setRange(String(event.value))} ariaLabel="Bubble range" />
                    </div>
                    <div style={chartFrameStyle}>
                        <ScatterChart
                            series={countrySeries}
                            xScale="log"
                            xAxisLabel="GDP per capita"
                            yAxisLabel="Life expectancy"
                            sizeLabel="Population"
                            sizeScale={sizeScale}
                            sizeRange={ranges[range]}
                            valueLabels
                            height={380}
                            formatX={formatGdp}
                            formatXTick={formatGdpTick}
                            formatY={formatYears}
                            formatSize={formatPopulation}
                            ariaLabel="GDP, life expectancy and population by country"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default BubbleCharts;
