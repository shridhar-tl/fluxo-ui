import React from 'react';

import { RadarChart } from '../../../components';
import type { RadarChartDatum, RadarChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, skillData, skillSeries } from './radar-chart-story-data';

const gappySeries: RadarChartSeries[] = [
    { key: 'a', label: 'Team A' },
    { key: 'b', label: 'Team B' },
];

const gappyData: RadarChartDatum[] = [
    { label: 'Speed', values: { a: 70, b: 55 } },
    { label: 'Quality', values: { a: null, b: 80 } },
    { label: 'Cost', values: { a: 60, b: undefined } },
    { label: 'Scope', values: { a: 85, b: 45 } },
    { label: 'Risk', values: { a: 40, b: 62 } },
];

const negativeData: RadarChartDatum[] = [
    { label: 'Growth', values: { delta: 12 } },
    { label: 'Margin', values: { delta: -8 } },
    { label: 'Churn', values: { delta: -15 } },
    { label: 'NPS', values: { delta: 6 } },
    { label: 'Cash', values: { delta: 3 } },
];

const twoAxes: RadarChartDatum[] = [
    { label: 'Attack', values: { alex: 70, sam: 50 } },
    { label: 'Defence', values: { alex: 40, sam: 80 } },
];

const manyAxes: RadarChartDatum[] = Array.from({ length: 24 }, (_, i) => ({
    label: `${String(i).padStart(2, '0')}:00`,
    values: { load: Math.round(30 + 25 * Math.sin((i / 24) * Math.PI * 2 - 1.2) + (i % 3) * 4) },
}));

const cards: { title: string; node: React.ReactNode }[] = [
    { title: 'Missing values skipped', node: <RadarChart data={gappyData} series={gappySeries} max={100} height={240} ariaLabel="Team scores with missing values" /> },
    {
        title: 'Missing values at the center',
        node: <RadarChart data={gappyData} series={gappySeries} max={100} missingValues="zero" height={240} ariaLabel="Team scores with missing values drawn at zero" />,
    },
    {
        title: 'Negative values',
        node: <RadarChart data={negativeData} series={[{ key: 'delta', label: 'Change', color: 'warning' }]} height={240} ariaLabel="Year over year change" />,
    },
    { title: 'Only two axes', node: <RadarChart data={twoAxes} series={skillSeries} height={240} ariaLabel="Two axis comparison" /> },
    {
        title: '24 axes',
        node: (
            <RadarChart
                data={manyAxes}
                series={[{ key: 'load', label: 'Server load' }]}
                shape="circle"
                markers="hover"
                axisLabelFontSize={9}
                height={260}
                ariaLabel="Server load by hour of day"
            />
        ),
    },
    { title: 'Narrow container', node: <div style={{ width: 180 }}><RadarChart data={skillData} series={skillSeries} height={200} showLegend={false} ariaLabel="Skill scores in a narrow space" /></div> },
    { title: 'No data', node: <RadarChart data={[]} series={skillSeries} height={200} ariaLabel="Empty radar chart" /> },
    {
        title: 'Every series hidden',
        node: <RadarChart data={skillData} series={skillSeries} defaultHiddenSeries={['alex', 'sam']} height={200} emptyMessage="Pick a series in the legend" ariaLabel="Skill scores" />,
    },
];

const code = `<RadarChart data={data} series={series} missingValues="zero" />
<RadarChart data={[]} series={series} emptyMessage="Pick a series in the legend" />`;

const EdgeCases: React.FC = () => (
    <>
        <ComponentDemo title="Edge Cases" description="Missing and negative values, very few or very many axes, narrow containers and empty data all render cleanly.">
            <div style={cardGridStyle}>
                {cards.map((card) => (
                    <div key={card.title} style={cardStyle}>
                        <span style={cardTitleStyle}>{card.title}</span>
                        {card.node}
                    </div>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default EdgeCases;
