import React from 'react';

import { PolarAreaChart } from '../../../src/components/polar-area-chart';
import type { PolarAreaChartDatum, PolarAreaChartSeries } from '../../../src/components/polar-area-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const data: PolarAreaChartDatum[] = [
    { key: 'search', label: 'Organic search', value: 4200, description: 'Unpaid search results' },
    { key: 'direct', label: 'Direct', value: 2900, color: 'success' },
    { key: 'social', label: 'Social', value: 1850, color: '#7c3aed' },
    { key: 'email', label: 'Email', value: null },
    { key: 'ads', label: 'Paid ads', value: 2350 },
];

const series: PolarAreaChartSeries[] = [
    { key: 'calm', label: 'Calm' },
    { key: 'breeze', label: 'Breeze', color: '#0284c7' },
    { key: 'strong', label: 'Strong', color: 'danger' },
];

const wind: PolarAreaChartDatum[] = ['N', 'E', 'S', 'W'].map((label, i) => ({
    key: label.toLowerCase(),
    label,
    values: { calm: [6, 3, 7, 8][i], breeze: [8, 4, 10, 12][i], strong: i === 1 ? null : [3, 0, 4, 6][i] },
}));

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-polar-area-chart-svg/;
const wedges = /class="eui-polar-area-chart-wedge /g;
const categoryLabels = /class="eui-polar-area-chart-category[" ]/g;
const valueLabels = /class="eui-polar-area-chart-value"/g;
const invalid = (html: string) => (/NaN|Infinity/.test(html.replace(/<table[\s\S]*<\/table>/, '')) ? 'output contains NaN or Infinity' : null);
const count = (pattern: RegExp, expected: number) => (html: string) => {
    const found = countMatches(html, pattern);
    return found === expected ? null : `expected ${expected} matches of ${pattern}, got ${found}`;
};

export const polarAreaChartSsr: SsrSuite = {
    component: 'PolarAreaChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <PolarAreaChart data={data} />,
            contains: ['height:320px', 'role="img"', 'aria-label="Polar area chart with 5 categories"', '<ul class="eui-polar-area-chart-legend"', 'aria-pressed="true"'],
            notContains: [svgPresent, 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'renders the full chart with initialWidth',
            render: () => <PolarAreaChart data={data} initialWidth={640} />,
            contains: [
                svgPresent,
                'role="group"',
                'aria-roledescription="polar area chart"',
                'tabindex="0"',
                '<table',
                '<th scope="row">Organic search</th>',
                '<td>No data</td>',
                'class="eui-polar-area-chart-tick"',
                'eui-polar-area-chart-grid-outer',
                '--eui-polar-area-chart-duration:700ms',
                '--eui-polar-area-chart-fill-opacity:0.75',
                'eui-polar-area-chart-animate',
                'eui-polar-area-chart-tone-success',
            ],
            notContains: ['role="tooltip"', 'class="eui-polar-area-chart-spoke"', categoryLabels],
            assert: [count(wedges, 4), invalid],
        },
        {
            name: 'renders category labels, value labels, spokes and a reference ring',
            render: () => (
                <PolarAreaChart
                    data={data}
                    initialWidth={560}
                    height={360}
                    showCategoryLabels
                    showSpokes
                    valueLabels
                    labelContent="label-value"
                    gridStyle="dashed"
                    referenceRings={[{ value: 3000, label: 'Target', color: 'success' }, { value: 99999 }]}
                />
            ),
            contains: ['class="eui-polar-area-chart-spoke"', 'eui-polar-area-chart-grid-dashed', 'eui-polar-area-chart-reference-dashed', '>Target</text>', 'Organic search: 4,200'],
            assert: [count(categoryLabels, 5), count(valueLabels, 4), count(/class="eui-polar-area-chart-reference /g, 1), invalid],
        },
        {
            name: 'renders a half circle with an inner radius, gaps and rounded corners',
            render: () => <PolarAreaChart data={data} initialWidth={480} startAngle={-90} endAngle={90} innerRadius={0.3} padAngle={3} cornerRadius={6} scale="sqrt" sort="descending" />,
            contains: [svgPresent, 'class="eui-polar-area-chart-tick"'],
            assert: [count(wedges, 4), invalid],
        },
        {
            name: 'renders stacked series with a series legend and a stacked data table',
            render: () => <PolarAreaChart data={wind} series={series} initialWidth={520} showCategoryLabels />,
            contains: ['aria-label="Polar area chart with 4 categories and 3 series"', 'aria-label="Series"', '<th scope="col">Breeze</th>', '<th scope="col">Total</th>', '<td>No data</td>', 'eui-polar-area-chart-tone-danger'],
            assert: [count(wedges, 11), count(categoryLabels, 4), invalid],
        },
        {
            name: 'hides series in stacked mode and categories in single mode',
            render: () => (
                <>
                    <PolarAreaChart data={wind} series={series} initialWidth={400} defaultHiddenKeys={['strong']} />
                    <PolarAreaChart data={data} initialWidth={400} hiddenKeys={['search', 'direct']} onHiddenKeysChange={noop} />
                </>
            ),
            contains: ['aria-pressed="false"', 'eui-polar-area-chart-legend-item-hidden', 'aria-label="Polar area chart with 3 categories"'],
            notContains: ['<th scope="col">Strong</th>', '<th scope="row">Organic search</th>'],
            assert: [count(wedges, 8 + 2), invalid],
        },
        {
            name: 'shows legend values and positions the legend on the side',
            render: () => <PolarAreaChart data={data} initialWidth={600} legendPosition="right" legendValue="percent" locale="de-DE" />,
            contains: ['eui-polar-area-chart-legend-right', 'eui-polar-area-chart-body', 'class="eui-polar-area-chart-legend-value"', /37\s%/u],
            assert: [invalid],
        },
        {
            name: 'renders a static legend without toggles and no legend at all',
            render: () => (
                <>
                    <PolarAreaChart data={data} initialWidth={400} legendToggleable={false} />
                    <PolarAreaChart data={data} initialWidth={400} showLegend={false} />
                </>
            ),
            contains: ['<span class="eui-polar-area-chart-legend-item"'],
            notContains: ['aria-pressed'],
            assert: [count(/<ul class="eui-polar-area-chart-legend"/g, 1)],
        },
        {
            name: 'applies custom formatters, fixed max and disabled animation',
            render: () => (
                <PolarAreaChart
                    data={data}
                    initialWidth={500}
                    max={5000}
                    tickCount={5}
                    valueLabels
                    formatValue={(value) => `$${value}`}
                    formatTick={(value) => `${value / 1000}k`}
                    formatLabel={(info) => `#${info.datumIndex}`}
                    animate={false}
                    showGrid={false}
                    onWedgeClick={noop}
                    onHover={noop}
                />
            ),
            contains: ['>5k</text>', '>#0</text>', '<td>$4200</td>', 'eui-polar-area-chart-clickable'],
            notContains: ['eui-polar-area-chart-animate', 'class="eui-polar-area-chart-grid '],
            assert: [invalid],
        },
        {
            name: 'renders the loading skeleton',
            render: () => <PolarAreaChart data={data} loading initialWidth={500} />,
            contains: ['aria-busy="true"', 'eui-polar-area-chart-skeleton', 'Polar area chart with 5 categories: Loading'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message for empty, zero and all-hidden data',
            render: () => (
                <>
                    <PolarAreaChart data={[]} initialWidth={400} emptyMessage="Nothing yet" />
                    <PolarAreaChart data={[{ label: 'Zero', value: 0 }, { label: 'Negative', value: -4 }]} initialWidth={400} />
                    <PolarAreaChart data={data} initialWidth={400} defaultHiddenKeys={['search', 'direct', 'social', 'email', 'ads']} />
                </>
            ),
            contains: ['Nothing yet', 'No data to display', 'eui-polar-area-chart-legend-item-hidden'],
            notContains: [svgPresent],
            assert: [count(/class="eui-polar-area-chart-empty"/g, 3)],
        },
        {
            name: 'renders one category and many categories',
            render: () => (
                <>
                    <PolarAreaChart data={[{ label: 'Only', value: 10 }]} initialWidth={300} valueLabels />
                    <PolarAreaChart data={Array.from({ length: 40 }, (_, i) => ({ label: `Day ${i + 1}`, value: (i % 7) + 1 }))} initialWidth={320} height={200} showCategoryLabels />
                </>
            ),
            contains: [svgPresent, 'aria-label="Polar area chart with 1 category"'],
            assert: [count(wedges, 41), invalid],
        },
        {
            name: 'accepts a custom aria label and forwards root props',
            render: () => <PolarAreaChart data={data} initialWidth={400} ariaLabel="Visits by channel" className="custom-chart" id="visits" data-testid="polar" />,
            contains: ['aria-label="Visits by channel"', 'class="eui-polar-area-chart eui-polar-area-chart-legend-bottom eui-polar-area-chart-animate custom-chart"', 'id="visits"', 'data-testid="polar"'],
        },
    ],
};
