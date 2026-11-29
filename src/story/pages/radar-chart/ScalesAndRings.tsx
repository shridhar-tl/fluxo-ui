import React from 'react';

import { RadarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { carData, carSeries, chartFrameStyle, productData, productSeries } from './radar-chart-story-data';

const targetRing = [{ value: 7, label: 'Target', color: 'success' }];

const code = `<RadarChart
    data={ratings}
    series={series}
    min={0}
    max={10}
    tickCount={5}
    referenceRings={[{ value: 7, label: 'Target', color: 'success' }]}
/>

const specs = [
    { label: 'Power (hp)', values: { hatch: 110, suv: 245 }, max: 300 },
    { label: 'Seats', values: { hatch: 4, suv: 7 }, max: 8 },
    { label: 'Safety (stars)', values: { hatch: 4, suv: 5 }, max: 5 },
];

<RadarChart data={specs} series={cars} scaleMode="per-axis" />`;

const ScalesAndRings: React.FC = () => (
    <>
        <ComponentDemo
            title="Fixed Range & Reference Rings"
            description="min and max fix the value range so several charts stay comparable; tickCount sets the number of rings. referenceRings mark targets or thresholds."
        >
            <div style={chartFrameStyle}>
                <RadarChart
                    data={productData}
                    series={productSeries}
                    min={0}
                    max={10}
                    tickCount={5}
                    referenceRings={targetRing}
                    ariaLabel="Product ratings out of ten with a target of seven"
                />
            </div>
        </ComponentDemo>
        <ComponentDemo
            title="Per-Axis Scales"
            description="With scaleMode set to per-axis every axis uses its own range, so axes with different units can share one chart. Set min and max on an axis to fix its range; tooltips always show the real values."
        >
            <div style={chartFrameStyle}>
                <RadarChart data={carData} series={carSeries} scaleMode="per-axis" tickCount={4} legendPosition="top" ariaLabel="Car specifications compared" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ScalesAndRings;
