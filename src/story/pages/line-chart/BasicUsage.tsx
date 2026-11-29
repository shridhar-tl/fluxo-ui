import React from 'react';

import { LineChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, revenueData, revenueSeries } from './line-chart-story-data';

const code = `import { LineChart } from 'fluxo-ui/charts';

const series = [{ key: 'revenue', label: 'Revenue' }];
const data = [
    { x: 'Jan', values: { revenue: 42 } },
    { x: 'Feb', values: { revenue: 48 } },
    { x: 'Mar', values: { revenue: 45 } },
];

<LineChart data={data} series={series} ariaLabel="Monthly revenue in thousands" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo title="Single Line" description="A responsive line with a value axis fitted to the data. Hover or focus the chart to read every point.">
            <div style={chartFrameStyle}>
                <LineChart data={revenueData} series={revenueSeries} ariaLabel="Monthly revenue in thousands" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
