import React from 'react';

import { RadarChart } from '../../../components';
import type { RadarChartProps } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, productData, productSeries, skillData, skillSeries, weatherData, weatherSeries } from './radar-chart-story-data';

const code = `<RadarChart data={data} series={series} shape="circle" curve="smooth" />
<RadarChart data={data} series={series} fill={false} lineStyle="dashed" markerShape="diamond" />
<RadarChart data={data} series={series} lineWidth={0} fillOpacity={0.45} markers="never" />
<RadarChart data={data} series={series} gridStyle="dashed" showSpokes={false} startAngle={30} />`;

const cards: { title: string; props: Partial<RadarChartProps> }[] = [
    { title: 'Circular grid, smooth curve', props: { shape: 'circle', curve: 'smooth' } },
    { title: 'Outlines only, dashed', props: { fill: false, lineStyle: 'dashed', markerShape: 'diamond' } },
    { title: 'Solid fills, no outline', props: { lineWidth: 0, fillOpacity: 0.45, markers: 'never' } },
    { title: 'Dashed grid, no spokes, rotated', props: { gridStyle: 'dashed', showSpokes: false, startAngle: 30 } },
];

const perSeries = [
    { ...productSeries[0], fillOpacity: 0.35, lineWidth: 3, marker: 'circle' as const },
    { ...productSeries[1], fill: false, lineStyle: 'dashed' as const, marker: 'square' as const },
    { ...productSeries[2], fill: false, lineStyle: 'dotted' as const, marker: 'triangle' as const },
];

const formatTemperature = (value: number) => `${value} °C`;

const ShapesAndStyles: React.FC = () => (
    <>
        <ComponentDemo title="Grid Shapes & Series Styles" description="Switch between polygon and circular grids, straight and smooth shapes, outlines and fills, marker shapes and grid line styles.">
            <div style={cardGridStyle}>
                {cards.map((card) => (
                    <div key={card.title} style={cardStyle}>
                        <span style={cardTitleStyle}>{card.title}</span>
                        <RadarChart data={skillData} series={skillSeries} height={260} showLegend={false} ariaLabel={`Skill scores: ${card.title}`} {...card.props} />
                    </div>
                ))}
            </div>
        </ComponentDemo>
        <ComponentDemo title="Per-Series Styles" description="Every series can set its own color, fill, line style, curve, marker and value labels.">
            <div style={{ width: '100%', maxWidth: 640 }}>
                <RadarChart data={productData} series={perSeries} max={10} tickCount={5} ariaLabel="Product ratings compared with two competitors" />
            </div>
        </ComponentDemo>
        <ComponentDemo title="Many Axes" description="Twelve monthly axes on a circular grid show seasonal patterns at a glance. Markers appear on the hovered axis only.">
            <div style={{ width: '100%', maxWidth: 560 }}>
                <RadarChart
                    data={weatherData}
                    series={weatherSeries}
                    shape="circle"
                    curve="smooth"
                    markers="hover"
                    fillOpacity={0.15}
                    formatValue={formatTemperature}
                    ariaLabel="Average monthly temperature in Seattle and Phoenix"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ShapesAndStyles;
