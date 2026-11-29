import React from 'react';

import { DonutChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, trafficData } from './donut-chart-story-data';

const code = `import { DonutChart } from 'fluxo-ui/charts';

const data = [
    { key: 'direct', label: 'Direct', value: 4200 },
    { key: 'search', label: 'Search', value: 3100 },
    { key: 'social', label: 'Social', value: 1600 },
    { key: 'email', label: 'Email', value: 900 },
    { key: 'referral', label: 'Referral', value: 600 },
];

<DonutChart data={data} ariaLabel="Visits by traffic source" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo title="Donut" description="Slices sized by value with the total in the center and a toggleable legend. Hover or focus the chart to read every slice.">
            <div style={chartFrameStyle}>
                <DonutChart data={trafficData} ariaLabel="Visits by traffic source" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
