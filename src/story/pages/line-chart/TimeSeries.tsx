import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { outageDate, releaseDate, visitorData, visitorSeries, weekendBands, wideFrameStyle } from './line-chart-story-data';

const zoneItems = [
    { value: 'UTC', label: 'UTC' },
    { value: 'America/New_York', label: 'New York' },
    { value: 'Asia/Kolkata', label: 'Kolkata' },
];

const weekendReferenceBands = weekendBands.map((band) => ({ ...band, color: 'secondary' as const }));
const events = [
    { x: releaseDate, label: 'v2.0 release', color: 'success' as const },
    { x: outageDate, label: 'Outage', color: 'danger' as const, lineStyle: 'solid' as const },
];

const code = `const data = days.map((day) => ({ x: day.date, values: { visitors: day.visitors, signups: day.signups } }));

<LineChart
    data={data}
    series={[
        { key: 'visitors', label: 'Visitors', area: true },
        { key: 'signups', label: 'Sign-ups', axis: 'secondary', curve: 'smooth' },
    ]}
    timeZone="America/New_York"
    xReferenceLines={[{ x: releaseDate, label: 'v2.0 release', color: 'success' }]}
    xReferenceBands={weekends}
    showXGrid
    secondaryAxisLabel="Sign-ups"
/>`;

const TimeSeries: React.FC = () => {
    const [timeZone, setTimeZone] = useState('UTC');

    return (
        <>
            <ComponentDemo
                title="Time Axis, Events & Periods"
                description="Date x values switch the axis to time with calendar-aware ticks that label month boundaries. xReferenceLines mark events, xReferenceBands shade periods, and timeZone sets the zone used for ticks and tooltips."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Time zone</span>
                        <SelectButton items={zoneItems} value={timeZone} onChange={(event) => setTimeZone(String(event.value))} ariaLabel="Time zone" />
                    </div>
                    <div style={wideFrameStyle}>
                        <LineChart
                            data={visitorData}
                            series={visitorSeries}
                            timeZone={timeZone}
                            xReferenceLines={events}
                            xReferenceBands={weekendReferenceBands}
                            showXGrid
                            yAxisLabel="Visitors"
                            secondaryAxisLabel="Sign-ups"
                            height={320}
                            ariaLabel="Daily visitors and sign-ups"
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

export default TimeSeries;
