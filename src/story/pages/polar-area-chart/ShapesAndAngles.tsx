import React from 'react';

import { PolarAreaChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, channelData, skillData } from './polar-area-chart-story-data';

const code = `<PolarAreaChart data={data} startAngle={-90} endAngle={90} showCategoryLabels />

<PolarAreaChart data={data} innerRadius={0.3} padAngle={3} cornerRadius={6} />

<PolarAreaChart data={data} sort="descending" showSpokes gridStyle="dashed" />

<PolarAreaChart data={data} fillOpacity={1} showGrid={false} showTickLabels={false} />`;

const examples: { title: string; node: React.ReactNode }[] = [
    {
        title: 'Half circle',
        node: <PolarAreaChart data={channelData} startAngle={-90} endAngle={90} showCategoryLabels showLegend={false} height={240} ariaLabel="Visits by channel, half circle" />,
    },
    {
        title: 'Inner radius, gaps and rounded corners',
        node: <PolarAreaChart data={skillData} innerRadius={0.3} padAngle={3} cornerRadius={6} showLegend={false} height={240} ariaLabel="Project scores with rounded wedges" />,
    },
    {
        title: 'Sorted with spokes and dashed grid',
        node: <PolarAreaChart data={channelData} sort="descending" showSpokes gridStyle="dashed" showLegend={false} height={240} ariaLabel="Visits by channel, sorted" />,
    },
    {
        title: 'Solid fill without grid',
        node: <PolarAreaChart data={skillData} fillOpacity={1} padAngle={2} showGrid={false} showTickLabels={false} showLegend={false} height={240} ariaLabel="Project scores without grid" />,
    },
    {
        title: 'Quarter circle',
        node: <PolarAreaChart data={skillData} startAngle={0} endAngle={90} showCategoryLabels showLegend={false} height={240} ariaLabel="Project scores, quarter circle" />,
    },
    {
        title: 'Rotated start',
        node: <PolarAreaChart data={channelData} startAngle={45} padAngle={1} showLegend={false} height={240} ariaLabel="Visits by channel, rotated" />,
    },
];

const ShapesAndAngles: React.FC = () => (
    <>
        <ComponentDemo
            title="Angles, Inner Radius & Styles"
            description="startAngle and endAngle draw a full circle, a half circle or any sector. innerRadius leaves an empty center, padAngle separates wedges, cornerRadius rounds them and sort orders categories by value."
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

export default ShapesAndAngles;
