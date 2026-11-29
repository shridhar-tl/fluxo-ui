import React from 'react';

import { BarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, revenueData, revenueSeries } from './bar-chart-story-data';

const code = `import { BarChart } from 'fluxo-ui/charts';

const series = [{ key: 'revenue', label: 'Revenue' }];
const data = [
    { label: 'Jan', values: { revenue: 42 } },
    { label: 'Feb', values: { revenue: 48 } },
    { label: 'Mar', values: { revenue: 45 } },
];

<BarChart data={data} series={series} ariaLabel="Monthly revenue in thousands" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo title="Vertical Bars" description="Columns with a nice value axis that always includes zero. The chart fills its container and redraws on resize.">
            <div style={chartFrameStyle}>
                <BarChart data={revenueData} series={revenueSeries} ariaLabel="Monthly revenue in thousands" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
