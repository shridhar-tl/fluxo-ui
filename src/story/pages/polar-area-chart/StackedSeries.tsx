import React from 'react';

import { PolarAreaChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, windData, windSeries } from './polar-area-chart-story-data';

const code = `const series = [
    { key: 'calm', label: '0 – 10 km/h', color: '#7dd3fc' },
    { key: 'breeze', label: '10 – 25 km/h', color: '#0284c7' },
    { key: 'strong', label: 'Over 25 km/h', color: '#1e3a8a' },
];

const data = [
    { label: 'N', values: { calm: 6, breeze: 8, strong: 3 } },
    { label: 'NE', values: { calm: 4, breeze: 5, strong: 2 } },
    // one entry per direction
];

<PolarAreaChart
    data={data}
    series={series}
    showCategoryLabels
    showSpokes
    formatValue={(value) => \`\${value}%\`}
    ariaLabel="Share of hours by wind direction and speed"
/>`;

const formatHours = (value: number) => `${value}%`;

const StackedSeries: React.FC = () => (
    <>
        <ComponentDemo
            title="Stacked Series (Wind Rose)"
            description="Pass series to stack several values in every category, outward from the center. The legend then toggles series, the tooltip lists every series with the category total, and Up / Down move between the segments of the focused category."
        >
            <div style={chartFrameStyle}>
                <PolarAreaChart
                    data={windData}
                    series={windSeries}
                    showCategoryLabels
                    showSpokes
                    formatValue={formatHours}
                    formatTick={formatHours}
                    height={380}
                    ariaLabel="Share of hours by wind direction and speed"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default StackedSeries;
