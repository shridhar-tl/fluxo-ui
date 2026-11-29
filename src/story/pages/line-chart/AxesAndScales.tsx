import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartDatum, LineChartSeries, LineChartYScale } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, formatThousands, growthData, growthSeries, trafficData, trafficSeries } from './line-chart-story-data';

const scaleItems = [
    { value: 'log', label: 'Logarithmic' },
    { value: 'linear', label: 'Linear' },
];

const formatYear = (value: number) => String(Math.round(value));

const sprintNames = ['Checkout Revamp Sprint 1', 'Checkout Revamp Sprint 2', 'Checkout Revamp Sprint 3', 'Checkout Revamp Sprint 4', 'Checkout Revamp Sprint 5', 'Checkout Revamp Sprint 6'];
const sprintSeries: LineChartSeries[] = [
    { key: 'committed', label: 'Committed' },
    { key: 'completed', label: 'Completed' },
];
const sprintData: LineChartDatum[] = sprintNames.map((name, index) => ({
    x: name,
    values: { committed: [34, 38, 36, 40, 42, 39][index], completed: [28, 35, 36, 33, 41, 39][index] },
}));
const formatSprintTick = (index: number) => `Sprint ${index + 1}`;

const code = `<LineChart data={growth} series={series} yScale="log" formatXTick={(year) => String(year)} />

<LineChart
    data={traffic}
    series={channels}
    min={0}
    tickCount={4}
    gridStyle="dashed"
    showXGrid
    yAxisLabel="Visits"
    xAxisLabel="Month"
    xLabelRotation={45}
/>

<LineChart data={sprints} series={points} formatXTick={(index) => \`Sprint \${index + 1}\`} />

<div style={{ height: 320 }}>
    <LineChart data={traffic} series={channels} height="fill" />
</div>`;

const AxesAndScales: React.FC = () => {
    const [scale, setScale] = useState<LineChartYScale>('log');

    return (
        <>
            <ComponentDemo
                title="Logarithmic Scale & Numeric X"
                description="yScale='log' keeps exponential growth readable. Numeric x values give a linear x axis with evenly spaced nice ticks."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Scale</span>
                        <SelectButton items={scaleItems} value={scale} onChange={(event) => setScale(event.value as LineChartYScale)} ariaLabel="Value scale" />
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={growthData}
                            series={growthSeries}
                            yScale={scale}
                            formatXTick={formatYear}
                            formatTick={formatThousands}
                            markers="always"
                            endLabels
                            showLegend={false}
                            ariaLabel="User and revenue growth per year"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo title="Axis Control" description="Fixed bounds, tick counts, grid styles, axis titles and rotated labels.">
                <div style={chartFrameStyle}>
                    <LineChart
                        data={trafficData}
                        series={trafficSeries}
                        min={0}
                        tickCount={4}
                        gridStyle="dashed"
                        showXGrid
                        yAxisLabel="Visits"
                        xAxisLabel="Month"
                        xLabelRotation={45}
                        legendPosition="right"
                        ariaLabel="Monthly visits by channel"
                    />
                </div>
            </ComponentDemo>
            <ComponentDemo
                title="Short Category Ticks"
                description="On a category axis formatXTick receives the index of the datum, so long names can be shortened on the axis while the tooltip and the screen reader table keep the full label."
            >
                <div style={chartFrameStyle}>
                    <LineChart data={sprintData} series={sprintSeries} formatXTick={formatSprintTick} markers="always" ariaLabel="Committed and completed points per sprint" />
                </div>
            </ComponentDemo>
            <ComponentDemo
                title="Fill the Parent Height"
                description="height='fill' sizes the chart to its parent, which needs a definite height. The plot takes the space the legend leaves and follows the parent when it resizes."
            >
                <div style={{ ...chartFrameStyle, height: 320, border: '1px dashed var(--eui-border)', borderRadius: 8, padding: 8 }}>
                    <LineChart data={trafficData} series={trafficSeries} height="fill" ariaLabel="Monthly visits by channel" />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default AxesAndScales;
