import React from 'react';

import { PolarAreaChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, channelData, monthData, skillData } from './polar-area-chart-story-data';

const code = `<PolarAreaChart data={months} showCategoryLabels valueLabels showLegend={false} />

<PolarAreaChart data={data} valueLabels labelContent="percent" legendPosition="right" legendValue="value" />

<PolarAreaChart data={data} legendPosition="top" legendValue="percent" legendToggleable={false} />`;

const examples: { title: string; node: React.ReactNode }[] = [
    {
        title: 'Category and value labels',
        node: <PolarAreaChart data={monthData} showCategoryLabels valueLabels showLegend={false} height={300} ariaLabel="Orders by month" />,
    },
    {
        title: 'Percent labels, legend on the right',
        node: <PolarAreaChart data={skillData} valueLabels labelContent="percent" legendPosition="right" legendValue="value" height={260} ariaLabel="Project scores with percentages" />,
    },
    {
        title: 'Legend on top with shares',
        node: <PolarAreaChart data={channelData} legendPosition="top" legendValue="percent" legendToggleable={false} height={240} ariaLabel="Visits by channel with shares" />,
    },
    {
        title: 'Label and value',
        node: <PolarAreaChart data={skillData} valueLabels labelContent="label-value" padAngle={2} showLegend={false} height={260} ariaLabel="Project scores with labels" />,
    },
];

const LabelsAndLegend: React.FC = () => (
    <>
        <ComponentDemo
            title="Category Labels, Value Labels & Legend"
            description="showCategoryLabels writes the category names around the chart, wrapping long names and skipping labels when categories are crowded. valueLabels writes the value, percent or label at the end of every wedge. The legend can sit on any side and show each value or share."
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

export default LabelsAndLegend;
