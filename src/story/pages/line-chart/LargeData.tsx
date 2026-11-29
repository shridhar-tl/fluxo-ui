import React, { useMemo, useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartXRange } from '../../../charts';
import { InputSwitch, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { createSensorData, sensorSeries, wideFrameStyle } from './line-chart-story-data';

const sizeItems = [
    { value: '10000', label: '10K' },
    { value: '100000', label: '100K' },
    { value: '250000', label: '250K' },
];

const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const sizeFormat = new Intl.NumberFormat('en-US');
const formatHumidity = (value: number) => `${value}%`;

const code = `<LineChart
    data={readings}
    series={[
        { key: 'temperature', label: 'Temperature' },
        { key: 'humidity', label: 'Humidity', axis: 'secondary', lineStyle: 'dashed' },
    ]}
    zoomable
    showNavigator
    downsample
    markers="hover"
    onXRangeChange={setRange}
/>`;

const LargeData: React.FC = () => {
    const [size, setSize] = useState('100000');
    const [downsample, setDownsample] = useState(true);
    const [range, setRange] = useState<LineChartXRange | null>(null);
    const data = useMemo(() => createSensorData(Number(size)), [size]);

    return (
        <>
            <ComponentDemo
                title="Huge Datasets, Zoom & Navigator"
                description="Hundreds of thousands of points stay smooth: lines are downsampled to about two points per pixel with the Largest-Triangle-Three-Buckets algorithm, while hover, keyboard and tooltips read the full data. Drag across the plot to zoom, Ctrl / ⌘ + wheel to zoom around the pointer, or drag the navigator window below."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Points</span>
                        <SelectButton
                            items={sizeItems}
                            value={size}
                            onChange={(event) => {
                                setRange(null);
                                setSize(String(event.value));
                            }}
                            ariaLabel="Number of points"
                        />
                        <InputSwitch checked={downsample} onChange={(event) => setDownsample(event.value)} label="Downsample" />
                    </div>
                    <div style={wideFrameStyle}>
                        <LineChart
                            data={data}
                            series={sensorSeries}
                            zoomable
                            showNavigator
                            downsample={downsample}
                            markers="hover"
                            xRange={range}
                            onXRangeChange={setRange}
                            yAxisLabel="°C"
                            secondaryAxisLabel="% RH"
                            formatSecondaryTick={formatHumidity}
                            height={320}
                            ariaLabel="Sensor readings every minute"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`${sizeFormat.format(data.length)} points per series. `}
                        {range ? `Showing ${dateFormat.format(range.from)} – ${dateFormat.format(range.to)}.` : 'Showing the full range.'}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LargeData;
