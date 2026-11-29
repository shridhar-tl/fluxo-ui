import React from 'react';

import { BarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { budgetData, budgetSeries, chartFrameStyle } from './bar-chart-story-data';

const code = `<BarChart
    mode="stacked"
    data={budget}
    series={[
        { key: 'planHardware', label: 'Planned hardware', stack: 'plan' },
        { key: 'planServices', label: 'Planned services', stack: 'plan' },
        { key: 'actualHardware', label: 'Actual hardware', stack: 'actual' },
        { key: 'actualServices', label: 'Actual services', stack: 'actual' },
    ]}
    valueAxisLabel="Spend (k$)"
    legendPosition="bottom"
    showValues
/>`;

const StackGroups: React.FC = () => (
    <>
        <ComponentDemo
            title="Stack groups"
            description="Series that share a stack id are stacked together and each stack sits next to the others, so plan and actual can be compared per quarter. Totals are shown per stack."
        >
            <div style={chartFrameStyle}>
                <BarChart
                    mode="stacked"
                    data={budgetData}
                    series={budgetSeries}
                    valueAxisLabel="Spend (k$)"
                    legendPosition="bottom"
                    showValues
                    height={280}
                    ariaLabel="Planned and actual spend per quarter"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default StackGroups;
