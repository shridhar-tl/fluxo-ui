import React from 'react';

import { RadarChart } from '../../../src/components/radar-chart';
import type { RadarChartDatum, RadarChartSeries } from '../../../src/components/radar-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const series: RadarChartSeries[] = [
    { key: 'alex', label: 'Alex' },
    { key: 'sam', label: 'Sam', color: '#7c3aed', fill: false, lineStyle: 'dashed', marker: 'diamond' },
];

const data: RadarChartDatum[] = [
    { key: 'frontend', label: 'Frontend', values: { alex: 88, sam: 62 }, description: 'Browser work' },
    { key: 'backend', label: 'Backend', values: { alex: 54, sam: 91 } },
    { key: 'design', label: 'Design', values: { alex: 76, sam: null } },
    { key: 'testing', label: 'Testing', values: { alex: 65, sam: 78 } },
    { key: 'devops', label: 'DevOps', values: { alex: 38, sam: 84 } },
];

const perAxis: RadarChartDatum[] = [
    { label: 'Power', values: { a: 110, b: 245 }, max: 300 },
    { label: 'Seats', values: { a: 4, b: 7 }, max: 8 },
    { label: 'Safety', values: { a: 4, b: 5 }, min: 0, max: 5 },
    { label: 'Price', values: { a: 21, b: 46 } },
];

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-radar-chart-svg/;
const shapes = /class="eui-radar-chart-shape/g;
const markers = /class="eui-radar-chart-marker"/g;
const invalid = (html: string) => (/NaN|Infinity/.test(html.replace(/<table[\s\S]*<\/table>/, '')) ? 'output contains NaN or Infinity' : null);

export const radarChartSsr: SsrSuite = {
    component: 'RadarChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <RadarChart data={data} series={series} />,
            contains: ['height:320px', 'role="img"', 'aria-label="Radar chart with 5 axes and 2 series"', 'eui-radar-chart-legend', 'aria-pressed="true"'],
            notContains: [svgPresent, 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'renders the full chart with initialWidth',
            render: () => <RadarChart data={data} series={series} initialWidth={640} />,
            contains: [
                svgPresent,
                'role="group"',
                'aria-roledescription="radar chart"',
                'tabindex="0"',
                '<table',
                '<th scope="row">Frontend</th>',
                '<td>No data</td>',
                'eui-radar-chart-axis-label',
                'eui-radar-chart-tick',
                'eui-radar-chart-spoke',
                'eui-radar-chart-shape-filled',
                'eui-radar-chart-shape-dashed',
                '--eui-radar-chart-duration:700ms',
                'eui-radar-chart-animate',
            ],
            notContains: ['role="tooltip"'],
            assert: [
                (html) => (countMatches(html, shapes) === 2 ? null : `expected 2 shapes, got ${countMatches(html, shapes)}`),
                (html) => (countMatches(html, markers) === 9 ? null : `expected 9 markers, got ${countMatches(html, markers)}`),
                invalid,
            ],
        },
        ...(['polygon', 'circle'] as const).flatMap((shape) =>
            (['linear', 'smooth'] as const).map((curve) => ({
                name: `renders a ${shape} grid with ${curve} shapes and every styling option`,
                render: () => (
                    <RadarChart
                        data={data}
                        series={series}
                        initialWidth={560}
                        height={360}
                        shape={shape}
                        curve={curve}
                        startAngle={30}
                        min={0}
                        max={100}
                        tickCount={5}
                        missingValues="zero"
                        gridStyle="dashed"
                        fillOpacity={0.4}
                        lineWidth={3}
                        markerShape="square"
                        markerSize={8}
                        valueLabels
                        referenceRings={[{ value: 70, label: 'Target', color: 'success' }]}
                        legendPosition="right"
                        tooltipMode="point"
                        onPointClick={noop}
                        onAxisClick={noop}
                        onHover={noop}
                        animationDuration={300}
                        locale="en-US"
                    />
                ),
                contains: [
                    svgPresent,
                    'eui-radar-chart-grid-dashed',
                    'eui-radar-chart-reference',
                    '>Target<',
                    'eui-radar-chart-value',
                    '>88<',
                    'eui-radar-chart-clickable',
                    '--eui-radar-chart-duration:300ms',
                    'Use the up and down arrow keys',
                    curve === 'smooth' ? / C[\d.-]+,[\d.-]+ / : /Z/,
                    shape === 'circle' ? /A[\d.]+,[\d.]+ 0 1,0/ : /eui-radar-chart-grid/,
                ],
                assert: [invalid],
            })),
        ),
        {
            name: 'renders per-axis scales without ring tick labels',
            render: () => (
                <RadarChart
                    data={perAxis}
                    series={[
                        { key: 'a', label: 'Hatch' },
                        { key: 'b', label: 'SUV' },
                    ]}
                    scaleMode="per-axis"
                    initialWidth={500}
                />
            ),
            contains: [svgPresent, '>Power<', '>Safety<'],
            notContains: ['class="eui-radar-chart-tick"'],
            assert: [invalid],
        },
        {
            name: 'shortens long axis labels and keeps the full text',
            render: () => (
                <RadarChart
                    data={[
                        { label: 'An extremely long axis label that cannot fit', values: { s: 3 } },
                        { label: 'Short', values: { s: 5 } },
                        { label: 'Another quite long axis label here', values: { s: 4 } },
                    ]}
                    series={[{ key: 's', label: 'Score' }]}
                    axisLabelMaxWidth={80}
                    initialWidth={320}
                    height={200}
                />
            ),
            contains: [svgPresent, '…', '<title>An extremely long axis label that cannot fit</title>'],
            notContains: ['<ul class="eui-radar-chart-legend"'],
            assert: [invalid],
        },
        {
            name: 'renders valid geometry for tiny charts, few axes, many axes and negative values',
            render: () => (
                <div>
                    <RadarChart data={data} series={series} initialWidth={60} height={120} />
                    <RadarChart data={data.slice(0, 1)} series={series} initialWidth={300} />
                    <RadarChart data={data.slice(0, 2)} series={series} initialWidth={300} />
                    <RadarChart
                        data={Array.from({ length: 36 }, (_, i) => ({ label: `Axis ${i}`, values: { s: i % 2 ? -i : i } }))}
                        series={[{ key: 's', label: 'S' }]}
                        initialWidth={400}
                    />
                    <RadarChart data={[{ label: 'A', values: { s: 5 } }, { label: 'B', values: { s: 5 } }, { label: 'C', values: { s: 5 } }]} series={[{ key: 's', label: 'S' }]} initialWidth={300} />
                </div>
            ),
            contains: [svgPresent],
            assert: [invalid],
        },
        {
            name: 'renders the loading skeleton',
            render: () => <RadarChart data={data} series={series} initialWidth={640} loading />,
            contains: ['aria-busy="true"', 'eui-radar-chart-skeleton', ': Loading"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message without data',
            render: () => <RadarChart data={[]} series={series} initialWidth={640} emptyMessage="Nothing yet" />,
            contains: ['Nothing yet', ': No data"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message when every series is hidden',
            render: () => <RadarChart data={data} series={series} initialWidth={640} defaultHiddenSeries={['alex', 'sam']} />,
            contains: ['eui-radar-chart-empty', 'aria-pressed="false"'],
            notContains: [svgPresent],
        },
        {
            name: 'reflects a controlled legend',
            render: () => <RadarChart data={data} series={series} initialWidth={640} hiddenSeries={['sam']} onHiddenSeriesChange={noop} />,
            contains: [svgPresent, 'aria-pressed="false"', 'Radar chart with 5 axes and 1 series'],
            assert: [(html) => (countMatches(html, shapes) === 1 ? null : `expected 1 shape, got ${countMatches(html, shapes)}`)],
        },
        {
            name: 'renders a static chart without markers, grid, spokes or animation',
            render: () => (
                <RadarChart data={data} series={series} initialWidth={640} markers="never" showGrid={false} showSpokes={false} showAxisLabels={false} animate={false} showLegend={false} tooltipMode="none" />
            ),
            contains: [svgPresent],
            notContains: ['eui-radar-chart-marker', 'eui-radar-chart-grid ', 'eui-radar-chart-spoke', /class="eui-radar-chart-axis-label[" ]/, 'eui-radar-chart-animate', '<ul class="eui-radar-chart-legend"'],
        },
    ],
};
