import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartYScale } from '../../../charts';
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
/>`;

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
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default AxesAndScales;
