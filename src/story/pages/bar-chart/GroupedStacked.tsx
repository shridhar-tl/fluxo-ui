import React, { useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartMode, BarChartOrientation } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowStyle, stackStyle } from '../../demo-styles';
import { channelData, channelSeries, chartFrameStyle } from './bar-chart-story-data';

const modeItems = [
    { label: 'Grouped', value: 'grouped' },
    { label: 'Stacked', value: 'stacked' },
    { label: '100%', value: 'percent' },
];

const orientationItems = [
    { label: 'Vertical', value: 'vertical' },
    { label: 'Horizontal', value: 'horizontal' },
];

const GroupedStacked: React.FC = () => {
    const [mode, setMode] = useState<BarChartMode>('grouped');
    const [orientation, setOrientation] = useState<BarChartOrientation>('vertical');

    const code = `<BarChart
    mode="${mode}"
    orientation="${orientation}"
    data={visitsByQuarter}
    series={[
        { key: 'organic', label: 'Organic' },
        { key: 'paid', label: 'Paid' },
        { key: 'referral', label: 'Referral' },
    ]}
    barSize={56}
    showValues
/>`;

    return (
        <>
            <ComponentDemo title="Grouped & Stacked" description="Several series per category: side by side, stacked, or stacked to 100% to compare shares. Hover a quarter to see every channel with its share and the total. Click a legend entry to hide or show its series.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <SelectButton items={modeItems} value={mode} onChange={(event) => setMode(event.value as BarChartMode)} ariaLabel="Mode" />
                        <SelectButton
                            items={orientationItems}
                            value={orientation}
                            onChange={(event) => setOrientation(event.value as BarChartOrientation)}
                            ariaLabel="Orientation"
                        />
                    </div>
                    <div style={chartFrameStyle}>
                        <BarChart mode={mode} orientation={orientation} data={channelData} series={channelSeries} barSize={56} showValues ariaLabel="Visits per quarter by channel" />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default GroupedStacked;
