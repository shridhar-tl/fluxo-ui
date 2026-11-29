import React from 'react';

import { LineChart } from '../../../src/components/line-chart';
import type { LineChartDatum, LineChartSeries } from '../../../src/components/line-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const data: LineChartDatum[] = [
    { key: 'jan', x: 'January', values: { online: 42, store: 30, margin: 28.6 } },
    { key: 'feb', x: 'February', values: { online: -8, store: 33, margin: null } },
    { key: 'mar', x: 'March', values: { online: 45, store: null, margin: 24.4 } },
    { key: 'apr', x: 'April', values: { online: 52, store: 35, margin: 32.7 } },
    { key: 'may', x: 'May', values: { online: 48, store: 38, margin: 30.1 } },
];

const series: LineChartSeries[] = [
    { key: 'online', label: 'Online', color: 'primary' },
    { key: 'store', label: 'In store', color: '#0d9488', lineStyle: 'dashed', marker: 'diamond' },
];

const comboSeries: LineChartSeries[] = [
    ...series,
    { key: 'margin', label: 'Margin', axis: 'secondary', curve: 'smooth', area: true, connectNulls: true, zones: [{ until: 25, color: 'danger' }, { color: 'success' }] },
];

const day = 24 * 60 * 60 * 1000;
const start = Date.UTC(2026, 0, 1);
const timeData: LineChartDatum[] = Array.from({ length: 90 }, (_, i) => ({ x: new Date(start + i * day), values: { a: 100 + ((i * 37) % 23), b: 80 + ((i * 17) % 31) } }));
const timeSeries: LineChartSeries[] = [
    { key: 'a', label: 'Alpha' },
    { key: 'b', label: 'Beta' },
];
const hugeData: LineChartDatum[] = Array.from({ length: 20000 }, (_, i) => ({ x: i, values: { a: Math.sin(i / 50) * 100 + (i % 7), b: Math.cos(i / 80) * 60 } }));
const logData: LineChartDatum[] = Array.from({ length: 8 }, (_, i) => ({ x: 2018 + i, values: { a: 10 * 3 ** i, b: i === 2 ? 0 : 5 * 2 ** i } }));

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-line-chart-svg"/;
const linePaths = /class="eui-line-chart-path[ "]/g;

export const lineChartSsr: SsrSuite = {
    component: 'LineChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <LineChart data={data} series={series} />,
            contains: ['height:280px', 'role="img"', 'aria-label="Line chart with 5 points and 2 series"', 'eui-line-chart-legend'],
            notContains: [svgPresent, ': No data"', 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'renders a fill-height chart that waits to measure its parent',
            render: () => <LineChart data={data} series={series} height="fill" initialWidth={640} />,
            contains: ['eui-line-chart-fill', 'role="img"', 'eui-line-chart-legend'],
            notContains: [svgPresent, 'height:280px', 'role="tooltip"'],
        },
        {
            name: 'formats category ticks with formatXTick and keeps the labels in the table',
            render: () => <LineChart data={data} series={series} initialWidth={640} formatXTick={(index) => `M${index + 1}`} />,
            contains: [svgPresent, '>M1<', '>M5<', '<th scope="row">January</th>'],
            notContains: ['role="tooltip"'],
        },
        {
            name: 'renders the full chart with initialWidth',
            render: () => <LineChart data={data} series={series} initialWidth={640} valueLabels="all" />,
            contains: [svgPresent, 'role="group"', 'aria-roledescription="line chart"', 'tabindex="0"', '<table', '>January<', 'eui-line-chart-value', 'eui-line-chart-zero'],
            notContains: ['role="tooltip"'],
            assert: [(html) => (countMatches(html, linePaths) === 2 ? null : `expected 2 line paths, got ${countMatches(html, linePaths)}`)],
        },
        {
            name: 'draws larger areas behind smaller ones and every line above every area',
            render: () => (
                <LineChart
                    data={data}
                    series={[
                        { key: 'margin', label: 'Margin', color: '#0d9488' },
                        { key: 'store', label: 'In store', color: '#d97706' },
                    ]}
                    area
                    initialWidth={640}
                />
            ),
            contains: [svgPresent, 'fill:url(#'],
            assert: [
                (html) => {
                    const layer = html.slice(html.indexOf('eui-line-chart-series-layer'));
                    return layer.indexOf('--eui-tone-base:#d97706') < layer.indexOf('--eui-tone-base:#0d9488') ? null : 'expected the larger In store area to be drawn first';
                },
                (html) => (html.lastIndexOf('class="eui-line-chart-area') < html.search(linePaths) ? null : 'expected every line after every area'),
            ],
        },
        {
            name: 'plots category points from edge to edge of the plot',
            render: () => <LineChart data={data} series={series} initialWidth={640} />,
            contains: [svgPresent],
            assert: [
                (html) => {
                    const clip = /class="eui-line-chart-clip-rect" x="([\d.]+)"[^>]*width="([\d.]+)"/.exec(html);
                    const ticks = [...html.matchAll(/class="eui-line-chart-x-tick"[^>]*style="transform:translate\(([\d.]+)px/g)].map((m) => Number(m[1]));
                    if (!clip || ticks.length !== data.length) return `expected a clip rect and ${data.length} x ticks`;
                    const left = Number(clip[1]);
                    const right = left + Number(clip[2]);
                    return Math.abs(ticks[0] - left) < 1 && Math.abs(ticks[ticks.length - 1] - right) < 1 ? null : `expected ticks at ${left} and ${right}, got ${ticks[0]} and ${ticks[ticks.length - 1]}`;
                },
            ],
        },
        ...(['normal', 'stacked', 'percent'] as const).flatMap((mode) =>
            (['linear', 'smooth', 'step', 'step-before', 'step-after'] as const).map((curve) => ({
                name: `renders ${mode} ${curve} combo chart with every styling option`,
                render: () => (
                    <LineChart
                        data={data}
                        series={comboSeries}
                        mode={mode}
                        curve={curve}
                        initialWidth={720}
                        height={320}
                        area
                        areaFill="solid"
                        areaOpacity={0.3}
                        lineWidth={3}
                        markers="always"
                        markerShape="cross"
                        markerSize={8}
                        valueLabels="extremes"
                        endLabels
                        gridStyle="dotted"
                        showXGrid
                        axisFontSize={12}
                        valueLabelFontSize={9}
                        xLabelRotation={45}
                        legendPosition="right"
                        yAxisLabel="Sales"
                        xAxisLabel="Month"
                        secondaryAxisLabel="Margin"
                        referenceLines={[{ value: 40, label: 'Target' }]}
                        referenceBands={[{ from: 20, to: 30, label: 'Normal', color: 'warning' }]}
                        xReferenceLines={[{ x: 'March', label: 'Launch', color: 'success' }]}
                        xReferenceBands={[{ from: 0, to: 1, label: 'Q1', color: 'info' }]}
                        formatX={(datum) => String(datum.x).slice(0, 3)}
                        formatSecondaryTick={(value) => `${value}%`}
                        getPointColor={(info) => (info.value < 0 ? 'danger' : undefined)}
                        animationDuration={400}
                        crosshair="xy"
                        tooltipMode="nearest"
                        onPointClick={noop}
                        onIndexClick={noop}
                        onHover={noop}
                        zoomable
                        locale="en-US"
                    />
                ),
                contains: [
                    svgPresent,
                    'eui-line-chart-body',
                    'eui-line-chart-path',
                    'eui-line-chart-area',
                    'eui-line-chart-marker',
                    'eui-line-chart-tick-secondary',
                    'eui-line-chart-grid-dotted',
                    'eui-line-chart-band',
                    'eui-line-chart-end-label',
                    'eui-line-chart-reference-line',
                    'eui-line-chart-hit-zoom',
                    'eui-line-chart-swatch-dashed',
                    '--eui-line-chart-duration:400ms',
                    '--eui-line-chart-axis-font:12px',
                    'd:path(',
                    'transform:translate(',
                    'url(#',
                    '>Jan<',
                    '>Sales<',
                    '>Month<',
                    '>Launch<',
                ],
            })),
        ),
        {
            name: 'renders a time axis with a time zone, navigator and controlled zoom',
            render: () => (
                <LineChart
                    data={timeData}
                    series={timeSeries}
                    initialWidth={800}
                    timeZone="America/New_York"
                    zoomable
                    showNavigator
                    xRange={{ from: start + 10 * day, to: start + 40 * day }}
                    onXRangeChange={noop}
                    xReferenceBands={[{ from: new Date(start + 14 * day), to: new Date(start + 16 * day), label: 'Sale' }]}
                />
            ),
            contains: [svgPresent, 'eui-line-chart-navigator', 'role="slider"', 'aria-label="Visible range start"', 'eui-line-chart-reset', 'Reset zoom', 'eui-line-chart-x-tick'],
        },
        {
            name: 'downsamples a huge numeric series and caps the screen reader table',
            render: () => <LineChart data={hugeData} series={timeSeries} initialWidth={600} accessibleTableLimit={50} />,
            contains: [svgPresent, 'Showing the first 50 of 20000 rows'],
            notContains: ['eui-line-chart-marker"'],
            assert: [(html) => (html.length < 400000 ? null : `expected downsampled markup under 400KB, got ${html.length} bytes`)],
        },
        {
            name: 'renders a log scale and skips non-positive values',
            render: () => <LineChart data={logData} series={timeSeries} initialWidth={600} yScale="log" markers="always" />,
            contains: [svgPresent, '>10K<', '>100<'],
        },
        {
            name: 'renders minimal sparkline-style chart with hidden axes',
            render: () => (
                <LineChart
                    data={data}
                    series={series.slice(0, 1)}
                    initialWidth={300}
                    height={90}
                    showYAxis={false}
                    showXAxis={false}
                    showGrid={false}
                    showAxisLine={false}
                    showZeroLine={false}
                    tooltipMode="none"
                    crosshair="none"
                    markers="never"
                />
            ),
            contains: [svgPresent, 'eui-line-chart-hit'],
            notContains: ['class="eui-line-chart-tick"', 'class="eui-line-chart-x-tick"', 'eui-line-chart-domain', 'eui-line-chart-zero', '<ul class="eui-line-chart-legend"'],
        },
        {
            name: 'renders a single point as a marker',
            render: () => <LineChart data={[{ x: 'Only', values: { online: 5 } }]} series={series.slice(0, 1)} initialWidth={400} />,
            contains: [svgPresent, 'eui-line-chart-marker'],
        },
        {
            name: 'renders the loading skeleton',
            render: () => <LineChart data={data} series={series} initialWidth={640} loading />,
            contains: ['aria-busy="true"', 'eui-line-chart-skeleton', ': Loading"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message without data',
            render: () => <LineChart data={[]} series={series} initialWidth={640} emptyMessage="Nothing yet" />,
            contains: ['Nothing yet', ': No data"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message when every series is hidden',
            render: () => <LineChart data={data} series={series} initialWidth={640} defaultHiddenSeries={['online', 'store']} />,
            contains: ['eui-line-chart-empty', 'aria-pressed="false"'],
            notContains: [svgPresent],
        },
        {
            name: 'reflects a controlled legend',
            render: () => <LineChart data={data} series={comboSeries} initialWidth={640} hiddenSeries={['store']} onHiddenSeriesChange={noop} />,
            contains: [svgPresent, 'aria-pressed="false"', 'aria-pressed="true"', 'Line chart with 5 points and 2 series'],
        },
        {
            name: 'renders a non-toggleable legend for a single series',
            render: () => <LineChart data={data} series={series.slice(0, 1)} initialWidth={640} showLegend legendToggleable={false} />,
            contains: ['<ul class="eui-line-chart-legend"'],
            notContains: ['aria-pressed'],
        },
    ],
};
