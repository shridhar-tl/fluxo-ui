import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartImageShape, LineChartXLabelContext } from '../../../charts';
import { InputSwitch, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle } from '../../demo-styles';
import { chartFrameStyle, deployData, deploySeries, teamVelocityData, teamVelocitySeries } from './line-chart-story-data';

const shapeItems = [
    { value: 'circle', label: 'Circle' },
    { value: 'rounded', label: 'Rounded' },
    { value: 'square', label: 'Square' },
];

const wrapperStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: 760 };
const controlsStyle: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '1rem' };
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem' };
const dayLabelStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 };

const dayFormatter = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

const weekdayStyle = (weekend: boolean): React.CSSProperties => ({
    fontSize: '0.625rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: weekend ? 'var(--eui-btn-danger-tone)' : 'var(--eui-text-muted)',
});

const renderDayLabel = (context: LineChartXLabelContext) => {
    const day = new Date(context.value);
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    return (
        <span style={dayLabelStyle}>
            <span style={{ color: 'var(--eui-text)', fontWeight: context.active ? 700 : 500 }}>{dayFormatter.format(day)}</span>
            <span style={weekdayStyle(weekend)}>{weekdayFormatter.format(day)}</span>
        </span>
    );
};

const imagesCode = `<LineChart
    data={[
        { x: 'Jane Cooper', image: 'https://example.com/jane.png', values: { shipped: 14, planned: 12 } },
        { x: 'Leslie Alexander', image: { name: 'Leslie Alexander', shape: 'rounded' }, values: { shipped: 8, planned: 9 } },
    ]}
    series={[
        { key: 'shipped', label: 'Stories shipped', area: true, curve: 'smooth' },
        { key: 'planned', label: 'Stories planned', lineStyle: 'dashed', marker: 'none' },
    ]}
    xImageSize={32}
    xImageShape="circle"
    showXImageLabel
/>`;

const renderCode = `const renderDay = (context: LineChartXLabelContext) => {
    const day = new Date(context.value);
    return (
        <span className="day-label">
            <span>{dayFormatter.format(day)}</span>
            <small>{weekdayFormatter.format(day)}</small>
        </span>
    );
};

<LineChart data={deployments} series={[{ key: 'deploys', label: 'Deployments', area: true }]} xLabelSize={36} renderXLabel={renderDay} integerTicks />`;

const CustomXLabels: React.FC = () => {
    const [shape, setShape] = useState<LineChartImageShape>('circle');
    const [showNames, setShowNames] = useState(true);
    return (
        <>
            <ComponentDemo
                title="Images on a category x axis"
                description="On a category x axis, give each row an image to show it in place of the tick label. Images fall back to initials while loading, when the URL fails or when only a name is given. When they do not fit side by side, only every n-th tick shows its image."
            >
                <div style={wrapperStyle}>
                    <div style={controlsStyle}>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Shape</span>
                            <SelectButton items={shapeItems} value={shape} onChange={(event) => setShape(event.value as LineChartImageShape)} ariaLabel="Image shape" />
                        </div>
                        <InputSwitch checked={showNames} onChange={(event) => setShowNames(event.value)} label="Show names" />
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={teamVelocityData}
                            series={teamVelocitySeries}
                            height={320}
                            xImageShape={shape}
                            showXImageLabel={showNames}
                            integerTicks
                            ariaLabel="Stories shipped and planned by team member"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={imagesCode} language="tsx" />
            </div>
            <ComponentDemo
                title="Render any x axis label"
                description="renderXLabel returns React content for each visible tick on any axis type. Here a time axis shows the date with the weekday below it and weekends highlighted. Reserve the height with xLabelSize; context.active is true for the hovered row on category axes."
            >
                <div style={chartFrameStyle}>
                    <LineChart data={deployData} series={deploySeries} height={300} xLabelSize={36} renderXLabel={renderDayLabel} integerTicks ariaLabel="Daily deployments" />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={renderCode} language="tsx" />
            </div>
        </>
    );
};

export default CustomXLabels;
