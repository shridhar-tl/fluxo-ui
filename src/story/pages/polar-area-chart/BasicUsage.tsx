import React from 'react';

import { PolarAreaChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { channelData, chartFrameStyle } from './polar-area-chart-story-data';

const code = `import { PolarAreaChart } from 'fluxo-ui/charts';

const data = [
    { label: 'Organic search', value: 4200 },
    { label: 'Direct', value: 2900 },
    { label: 'Social', value: 1850 },
    { label: 'Email', value: 1400 },
    { label: 'Referral', value: 960 },
    { label: 'Paid ads', value: 2350 },
];

<PolarAreaChart data={data} ariaLabel="Visits by channel" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Polar Area"
            description="Every category gets the same angle and a radius set by its value. Hover a wedge, or focus the chart and use the arrow keys, to read its value and share of the total. Click a legend item to hide that category."
        >
            <div style={chartFrameStyle}>
                <PolarAreaChart data={channelData} ariaLabel="Visits by channel" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
