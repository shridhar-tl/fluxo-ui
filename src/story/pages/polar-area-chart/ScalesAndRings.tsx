import React from 'react';

import { PolarAreaChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, channelData, skillData } from './polar-area-chart-story-data';

const code = `<PolarAreaChart data={data} scale="sqrt" />

<PolarAreaChart data={data} max={10} tickCount={5} />

<PolarAreaChart
    data={data}
    max={10}
    referenceRings={[
        { value: 7, label: 'Target', color: 'success' },
        { value: 4, label: 'Minimum', color: 'danger', lineStyle: 'dotted' },
    ]}
/>`;

const rings = [
    { value: 7, label: 'Target', color: 'success' },
    { value: 4, label: 'Minimum', color: 'danger', lineStyle: 'dotted' as const },
];

const examples: { title: string; node: React.ReactNode }[] = [
    { title: 'Linear radius', node: <PolarAreaChart data={channelData} showLegend={false} height={240} ariaLabel="Visits by channel, linear scale" /> },
    { title: 'Area scale (sqrt)', node: <PolarAreaChart data={channelData} scale="sqrt" showLegend={false} height={240} ariaLabel="Visits by channel, area scale" /> },
    { title: 'Fixed max and five rings', node: <PolarAreaChart data={skillData} max={10} tickCount={5} showLegend={false} height={240} ariaLabel="Project scores out of ten" /> },
    { title: 'Reference rings', node: <PolarAreaChart data={skillData} max={10} referenceRings={rings} showLegend={false} height={240} ariaLabel="Project scores with target and minimum" /> },
];

const ScalesAndRings: React.FC = () => (
    <>
        <ComponentDemo
            title="Scales, Ranges & Reference Rings"
            description="The linear scale maps values to the radius; scale sqrt maps them to the wedge area so the eye compares sizes fairly. max and tickCount control the grid, and referenceRings mark targets or limits."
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

export default ScalesAndRings;
