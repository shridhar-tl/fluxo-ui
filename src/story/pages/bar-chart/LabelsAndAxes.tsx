import React, { useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartLabelRotation, BarChartTooltipMode } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, countryData, countrySeries } from './bar-chart-story-data';

const rotationItems = [
    { label: 'Auto', value: 'auto' },
    { label: '0°', value: '0' },
    { label: '45°', value: '45' },
    { label: '90°', value: '90' },
];

const tooltipItems = [
    { label: 'Category', value: 'category' },
    { label: 'Bar', value: 'bar' },
    { label: 'None', value: 'none' },
];

const toRotation = (value: string): BarChartLabelRotation => (value === 'auto' ? 'auto' : (Number(value) as 0 | 45 | 90));

const LabelsAndAxes: React.FC = () => {
    const [rotation, setRotation] = useState('auto');
    const [tooltipMode, setTooltipMode] = useState<BarChartTooltipMode>('category');

    const code = `<BarChart
    data={usersByCountry}
    series={[{ key: 'users', label: 'Active users', color: 'info' }]}
    categoryLabelRotation={${rotation === 'auto' ? '\'auto\'' : rotation}}
    tooltipMode="${tooltipMode}"
    valueAxisLabel="Users"
    categoryAxisLabel="Country"
/>`;

    return (
        <>
            <ComponentDemo
                title="Crowded labels, axis titles & tooltip modes"
                description="With many categories the labels rotate instead of overlapping (auto). Axis titles name each axis. The category tooltip reacts to the whole column, the bar tooltip only to the bar itself."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Labels</span>
                        <SelectButton items={rotationItems} value={rotation} onChange={(event) => setRotation(event.value as string)} ariaLabel="Label rotation" />
                    </div>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Tooltip</span>
                        <SelectButton
                            items={tooltipItems}
                            value={tooltipMode}
                            onChange={(event) => setTooltipMode(event.value as BarChartTooltipMode)}
                            ariaLabel="Tooltip mode"
                        />
                    </div>
                    <div style={chartFrameStyle}>
                        <BarChart
                            data={countryData}
                            series={countrySeries}
                            categoryLabelRotation={toRotation(rotation)}
                            tooltipMode={tooltipMode}
                            valueAxisLabel="Users"
                            categoryAxisLabel="Country"
                            height={300}
                            ariaLabel="Active users per country"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LabelsAndAxes;
