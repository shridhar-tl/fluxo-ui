import React from 'react';

import { ScatterChart } from '../../../src/components/scatter-chart';
import type { ScatterChartSeries } from '../../../src/components/scatter-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const series: ScatterChartSeries[] = [
    {
        key: 'a',
        label: 'Alpha',
        data: [
            { key: 'p1', label: 'First', x: 1, y: 4, description: 'Opening value' },
            { key: 'p2', x: 2, y: 7 },
            { key: 'p3', x: 3, y: null },
            { key: 'p4', x: 4, y: 5, color: 'success' },
        ],
    },
    {
        key: 'b',
        label: 'Beta',
        marker: 'diamond',
        color: '#7c3aed',
        data: [
            { x: 1.5, y: 2 },
            { x: 2.5, y: 3.5 },
            { x: 3.5, y: 6 },
        ],
    },
];

const bubbles: ScatterChartSeries[] = [
    {
        key: 'c',
        label: 'Countries',
        data: [
            { label: 'Big', x: 1000, y: 70, size: 1400 },
            { label: 'Mid', x: 10000, y: 78, size: 300 },
            { label: 'Small', x: 50000, y: 82, size: 40 },
            { label: 'Zero', x: 0, y: 60, size: 10 },
        ],
    },
];

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-scatter-chart-svg/;
const markers = /class="eui-scatter-chart-marker[" ]/g;
const valueLabels = /class="eui-scatter-chart-value"/g;
const invalid = (html: string) => (/NaN|Infinity/.test(html.replace(/<table[\s\S]*<\/table>/, '')) ? 'output contains NaN or Infinity' : null);
const count = (pattern: RegExp, expected: number) => (html: string) => {
    const found = countMatches(html, pattern);
    return found === expected ? null : `expected ${expected} matches of ${pattern}, got ${found}`;
};

export const scatterChartSsr: SsrSuite = {
    component: 'ScatterChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <ScatterChart series={series} />,
            contains: ['height:300px', 'role="img"', 'aria-label="Scatter chart with 6 points in 2 series"', '<ul class="eui-scatter-chart-legend"', 'aria-pressed="true"'],
            notContains: [svgPresent, 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'renders the full chart with initialWidth',
            render: () => <ScatterChart series={series} initialWidth={640} xAxisLabel="Time" yAxisLabel="Value" />,
            contains: [
                svgPresent,
                'role="group"',
                'aria-roledescription="scatter chart"',
                'tabindex="0"',
                '<table',
                '<th scope="col">Time</th>',
                '<th scope="row">Alpha</th>',
                '<td>First</td>',
                'class="eui-scatter-chart-tick"',
                'class="eui-scatter-chart-axis-title"',
                '<clipPath',
                'eui-scatter-chart-animate',
                'eui-scatter-chart-morph',
                'eui-scatter-chart-tone-success',
                'eui-scatter-chart-tone-primary',
            ],
            notContains: ['role="tooltip"', 'class="eui-scatter-chart-reset"', valueLabels, 'eui-scatter-chart-trend'],
            assert: [count(markers, 6), invalid],
        },
        {
            name: 'renders bubbles on a log axis with a size legend and skips non-positive x',
            render: () => <ScatterChart series={bubbles} xScale="log" sizeLabel="Population" valueLabels initialWidth={600} />,
            contains: [
                'aria-roledescription="bubble chart"',
                'aria-label="Bubble chart with 3 points"',
                'eui-scatter-chart-size-legend',
                'Population',
                '<th scope="col">Population</th>',
                '>1,400<',
                '>Big<',
            ],
            notContains: ['>Zero<'],
            assert: [count(markers, 3), invalid],
        },
        {
            name: 'renders trend lines, connecting lines and references',
            render: () => (
                <ScatterChart
                    series={series}
                    initialWidth={560}
                    trendline="linear"
                    showLine
                    lineStyle="dashed"
                    referenceLines={[{ value: 5, label: 'Target', color: 'success' }, { value: Number.NaN }]}
                    referenceBands={[{ from: 2, to: 3, label: 'Band' }]}
                    xReferenceLines={[{ value: 2, label: 'Launch' }]}
                    xReferenceBands={[{ from: 3, to: 4 }]}
                    gridStyle="dotted"
                />
            ),
            contains: [
                'class="eui-scatter-chart-trend"',
                'R² = ',
                'eui-scatter-chart-path-dashed',
                '>Target<',
                '>Launch<',
                'class="eui-scatter-chart-band"',
                'eui-scatter-chart-grid-dotted',
                'trend: slope',
            ],
            assert: [invalid],
        },
        {
            name: 'renders point labels with each label content',
            render: () => (
                <>
                    <ScatterChart series={series} initialWidth={600} valueLabels labelContent="xy" />
                    <ScatterChart series={series} initialWidth={600} valueLabels formatLabel={(info) => `#${info.pointIndex}`} />
                </>
            ),
            contains: ['>1, 4<', '>#0<'],
            assert: [invalid],
        },
        {
            name: 'applies a viewport only when zoomable and shows the reset button',
            render: () => (
                <>
                    <ScatterChart series={series} initialWidth={600} zoomable defaultViewport={{ xMin: 1, xMax: 2.5, yMin: 1, yMax: 8 }} />
                    <ScatterChart series={series} initialWidth={600} viewport={{ xMin: 1, xMax: 2, yMin: 1, yMax: 8 }} />
                </>
            ),
            contains: ['class="eui-scatter-chart-reset"', 'eui-scatter-chart-zoomable', 'Reset zoom'],
            assert: [count(/class="eui-scatter-chart-reset"/g, 1), invalid],
        },
        {
            name: 'hides series from defaultHiddenSeries and keeps the legend',
            render: () => <ScatterChart series={series} initialWidth={600} defaultHiddenSeries={['a']} />,
            contains: ['aria-pressed="false"', 'Scatter chart with 3 points'],
            assert: [count(markers, 3), invalid],
        },
        {
            name: 'shows the empty message when every series is hidden',
            render: () => <ScatterChart series={series} initialWidth={600} defaultHiddenSeries={['a', 'b']} emptyMessage="Nothing visible" />,
            contains: ['Nothing visible', '<ul class="eui-scatter-chart-legend"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders empty data, loading and a single point',
            render: () => (
                <>
                    <ScatterChart series={[]} initialWidth={500} emptyMessage="No measurements" />
                    <ScatterChart series={series} initialWidth={500} loading />
                    <ScatterChart series={[{ key: 's', label: 'Single', trendline: 'linear', data: [{ x: 5, y: 5 }] }]} initialWidth={500} />
                    <ScatterChart series={[{ key: 'i', label: 'Same', data: [{ x: 2, y: 2 }, { x: 2, y: 2 }] }]} initialWidth={500} />
                </>
            ),
            contains: ['No measurements', 'aria-busy="true"', 'eui-scatter-chart-skeleton', 'Scatter chart with 1 point'],
            notContains: ['class="eui-scatter-chart-trend"'],
            assert: [count(markers, 3), invalid],
        },
        {
            name: 'formats with an explicit locale and custom formatters',
            render: () => (
                <ScatterChart
                    series={[{ key: 'm', label: 'Miete', data: [{ x: 1234.5, y: 1500.25 }, { x: 2500, y: 2200 }] }]}
                    locale="de-DE"
                    initialWidth={600}
                    formatY={(value) => `${value} €`}
                    legendPosition="right"
                    showLegend
                />
            ),
            contains: ['1.234,5', '1500.25 €', 'eui-scatter-chart-legend-right', 'eui-scatter-chart-body'],
            assert: [invalid],
        },
        {
            name: 'keeps hydration stable and accepts handlers',
            render: () => <ScatterChart series={series} initialWidth={600} onPointClick={noop} onHover={noop} animate={false} animationDuration={300} ariaLabel="Custom" />,
            contains: ['aria-label="Custom"', 'eui-scatter-chart-clickable', '--eui-scatter-chart-duration:300ms', 'Press Enter to select.'],
            notContains: ['eui-scatter-chart-animate'],
            assert: [invalid],
        },
    ],
};
