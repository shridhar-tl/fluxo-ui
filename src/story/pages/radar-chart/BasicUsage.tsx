import React from 'react';

import { RadarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, skillData, skillSeries } from './radar-chart-story-data';

const code = `import { RadarChart } from 'fluxo-ui/charts';

const series = [
    { key: 'alex', label: 'Alex' },
    { key: 'sam', label: 'Sam' },
];

const data = [
    { label: 'Frontend', values: { alex: 88, sam: 62 } },
    { label: 'Backend', values: { alex: 54, sam: 91 } },
    { label: 'Design', values: { alex: 76, sam: 40 } },
    { label: 'Testing', values: { alex: 65, sam: 78 } },
    { label: 'DevOps', values: { alex: 38, sam: 84 } },
    { label: 'Communication', values: { alex: 82, sam: 70 } },
];

<RadarChart data={data} series={series} ariaLabel="Skill scores by area" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Radar"
            description="Each item in data is an axis; each series is a shape that reads its value on every axis. Hover an axis or focus the chart and use the arrow keys to read every value."
        >
            <div style={chartFrameStyle}>
                <RadarChart data={skillData} series={skillSeries} ariaLabel="Skill scores by area" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
