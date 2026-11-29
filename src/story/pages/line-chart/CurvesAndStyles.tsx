import React from 'react';

import { LineChart } from '../../../charts';
import type { LineChartCurve, LineChartMarkerShape } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { captionStyle, cardGridStyle, chartFrameStyle, curveData, curveSeries, forecastData, forecastSeries } from './line-chart-story-data';

const curves: { curve: LineChartCurve; title: string; caption: string }[] = [
    { curve: 'linear', title: 'Linear', caption: 'Straight segments between points.' },
    { curve: 'smooth', title: 'Smooth', caption: 'Monotone spline that never overshoots the data.' },
    { curve: 'step', title: 'Step', caption: 'Changes value halfway between points.' },
    { curve: 'step-before', title: 'Step before', caption: 'Jumps at the start of each interval.' },
    { curve: 'step-after', title: 'Step after', caption: 'Holds each value until the next point.' },
];

const markerShapes: LineChartMarkerShape[] = ['circle', 'square', 'diamond', 'triangle', 'cross'];
const shapeSeries = markerShapes.map((marker, index) => ({ key: `s${index}`, label: marker, marker, markerSize: 8 }));
const shapeData = Array.from({ length: 8 }, (_, i) => ({ x: i + 1, values: Object.fromEntries(markerShapes.map((_, s) => [`s${s}`, 10 + s * 8 + ((i * (s + 3)) % 7)])) }));

const code = `<LineChart data={data} series={series} curve="smooth" />
<LineChart data={data} series={series} curve="step-after" markers="always" />

const series = [
    { key: 'actual', label: 'Actual', marker: 'circle' },
    { key: 'forecast', label: 'Forecast', lineStyle: 'dashed', marker: 'none' },
];
<LineChart data={data} series={series} lineWidth={3} />`;

const CurvesAndStyles: React.FC = () => (
    <>
        <ComponentDemo title="Curves" description="Choose how points are joined, per chart with curve or per series.">
            <div style={cardGridStyle}>
                {curves.map(({ curve, title, caption }) => (
                    <Card key={curve} title={title} padding="sm">
                        <LineChart data={curveData} series={curveSeries} curve={curve} markers="always" height={170} ariaLabel={`${title} curve`} />
                        <div style={captionStyle}>{caption}</div>
                    </Card>
                ))}
            </div>
        </ComponentDemo>
        <ComponentDemo title="Line Styles & Markers" description="Dashed and dotted strokes, five marker shapes and per-series widths keep lines distinguishable without relying on color.">
            <div style={stackStyle}>
                <div style={chartFrameStyle}>
                    <LineChart data={forecastData} series={forecastSeries} lineWidth={3} markers="always" ariaLabel="Actual and forecast sales" />
                </div>
                <div style={chartFrameStyle}>
                    <LineChart data={shapeData} series={shapeSeries} markers="always" height={240} legendPosition="bottom" ariaLabel="Marker shapes" />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default CurvesAndStyles;
