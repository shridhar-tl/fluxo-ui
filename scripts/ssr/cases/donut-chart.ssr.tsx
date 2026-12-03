import React from 'react';

import { DonutChart } from '../../../src/components/donut-chart';
import type { DonutChartDatum } from '../../../src/components/donut-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const data: DonutChartDatum[] = [
    { key: 'direct', label: 'Direct', value: 420 },
    { key: 'search', label: 'Search', value: 310, color: 'success' },
    { key: 'social', label: 'Social', value: 160, color: '#7c3aed', description: 'Paid and organic social' },
    { key: 'email', label: 'Email', value: 90 },
    { key: 'missing', label: 'Missing', value: null },
];

const nested: DonutChartDatum[] = [
    {
        key: 'hardware',
        label: 'Hardware',
        value: 540,
        children: [
            { key: 'laptops', label: 'Laptops', value: 300 },
            { key: 'phones', label: 'Phones', value: 160 },
            { key: 'tablets', label: 'Tablets', value: 80, color: 'warning' },
        ],
    },
    { key: 'software', label: 'Software', value: 320, children: [{ label: 'Licences', value: 200 }, { label: 'Subscriptions', value: 120 }] },
    { key: 'services', label: 'Services', value: 140 },
];

const longTail: DonutChartDatum[] = [
    { label: 'Alpha', value: 500 },
    { label: 'Beta', value: 300 },
    ...Array.from({ length: 12 }, (_, i) => ({ label: `Small ${i + 1}`, value: 4 + i })),
];

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-donut-chart-svg/;
const slicePaths = /class="eui-donut-chart-slice-path"/g;

export const donutChartSsr: SsrSuite = {
    component: 'DonutChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <DonutChart data={data} />,
            contains: ['height:280px', 'role="img"', 'aria-label="Donut chart with 4 slices, total 980"', 'eui-donut-chart-legend', 'aria-pressed="true"'],
            notContains: [svgPresent, 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'renders the full donut with initialWidth',
            render: () => <DonutChart data={data} initialWidth={640} />,
            contains: [svgPresent, 'role="group"', 'aria-roledescription="donut chart"', 'tabindex="0"', '<table', '>Direct<', 'eui-donut-chart-center', '>Total<', '>980<', 'eui-donut-chart-label', 'mask="url(#', '--eui-donut-chart-duration:700ms', '42.9%', '<td>No data</td>', 'maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="280"'],
            notContains: ['role="tooltip"'],
            assert: [(html) => (countMatches(html, slicePaths) === 4 ? null : `expected 4 slices, got ${countMatches(html, slicePaths)}`)],
        },
        ...(['none', 'inside', 'outside', 'auto'] as const).flatMap((labelPosition) =>
            (['value', 'percent', 'label', 'label-value', 'label-percent'] as const).map((labelContent) => ({
                name: `renders ${labelPosition} ${labelContent} labels with every styling option`,
                render: () => (
                    <DonutChart
                        data={data}
                        initialWidth={720}
                        height={320}
                        innerRadius={0.5}
                        startAngle={-90}
                        endAngle={270}
                        padAngle={2}
                        cornerRadius={6}
                        sort="descending"
                        fill="gradient"
                        labelPosition={labelPosition}
                        labelContent={labelContent}
                        minLabelAngle={4}
                        labelFontSize={12}
                        legendPosition="bottom"
                        legendValue="value"
                        selectionMode="multiple"
                        defaultSelectedKeys={['search']}
                        explodeOffset={12}
                        hoverOffset={4}
                        animationDuration={400}
                        onSliceClick={noop}
                        onHover={noop}
                        locale="en-US"
                    />
                ),
                contains: [svgPresent, 'eui-donut-chart-slice-path', 'eui-donut-chart-slice-selected', 'radialGradient', 'eui-donut-chart-gradient', '--eui-donut-chart-duration:400ms', 'transform:translate(', 'eui-donut-chart-clickable', /A[\d.]+,[\d.]+ 0 [01] 1 /],
            })),
        ),
        {
            name: 'renders a pie with outside labels and leader lines',
            render: () => <DonutChart data={data} innerRadius={0} initialWidth={640} labelPosition="outside" labelContent="label-percent" />,
            contains: [svgPresent, 'aria-roledescription="pie chart"', 'eui-donut-chart-leader', 'eui-donut-chart-label-outside', '>Direct 42.9%<'],
            notContains: ['eui-donut-chart-center'],
        },
        {
            name: 'renders a semicircle gauge with a bottom-aligned center',
            render: () => <DonutChart data={data} initialWidth={480} startAngle={-90} endAngle={90} centerLabel="Visits" centerValue="980 total" />,
            contains: [svgPresent, '>Visits<', '>980 total<'],
        },
        {
            name: 'renders valid geometry across extreme shapes and tiny slices',
            render: () => (
                <div>
                    {[0, 0.3, 0.9].flatMap((innerRadius) =>
                        [0, 4, 20].flatMap((padAngle) =>
                            [0, 6, 40].map((cornerRadius) => (
                                <DonutChart
                                    key={`${innerRadius}-${padAngle}-${cornerRadius}`}
                                    data={[...longTail, { label: 'Huge', value: 100000 }]}
                                    initialWidth={260}
                                    height={160}
                                    innerRadius={innerRadius}
                                    padAngle={padAngle}
                                    cornerRadius={cornerRadius}
                                    startAngle={-120}
                                    endAngle={60}
                                    labelPosition="auto"
                                    showLegend={false}
                                />
                            )),
                        ),
                    )}
                </div>
            ),
            contains: [svgPresent],
        },
        {
            name: 'renders an asymmetric quarter ring that fills the frame',
            render: () => <DonutChart data={data} initialWidth={500} startAngle={0} endAngle={90} showLegend={false} />,
            contains: [svgPresent, 'width="500" height="280"'],
            assert: [(html) => (countMatches(html, slicePaths) === 4 ? null : `expected 4 slices, got ${countMatches(html, slicePaths)}`)],
        },
        {
            name: 'renders nested rings with shaded children',
            render: () => <DonutChart data={nested} initialWidth={640} labelPosition="auto" />,
            contains: [svgPresent, 'eui-donut-chart-slice-shade', '--eui-donut-chart-mix:', '>Hardware: Laptops<', 'Use the up arrow key'],
            assert: [(html) => (countMatches(html, slicePaths) === 8 ? null : `expected 8 slices, got ${countMatches(html, slicePaths)}`)],
        },
        {
            name: 'groups small slices into Other',
            render: () => <DonutChart data={longTail} initialWidth={640} groupThreshold={0.03} otherLabel="Everything else" />,
            contains: [svgPresent, '>Everything else<'],
            notContains: ['>Small 1<'],
            assert: [(html) => (countMatches(html, slicePaths) === 3 ? null : `expected 3 slices, got ${countMatches(html, slicePaths)}`)],
        },
        {
            name: 'renders a custom center',
            render: () => <DonutChart data={data} initialWidth={640} renderCenter={(active, total) => <strong>{active ? active.datum.label : `Sum ${total}`}</strong>} />,
            contains: ['<strong>Sum 980</strong>'],
        },
        {
            name: 'renders a single slice as a full ring',
            render: () => <DonutChart data={[{ label: 'Only', value: 5 }]} initialWidth={400} showLegend={false} />,
            contains: [svgPresent, 'eui-donut-chart-slice-path'],
            notContains: ['<ul class="eui-donut-chart-legend"'],
        },
        {
            name: 'renders the loading skeleton',
            render: () => <DonutChart data={data} initialWidth={640} loading />,
            contains: ['aria-busy="true"', 'eui-donut-chart-skeleton', ': Loading"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message without data',
            render: () => <DonutChart data={[]} initialWidth={640} emptyMessage="Nothing yet" />,
            contains: ['Nothing yet', ': No data"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message when every value is zero or missing',
            render: () => <DonutChart data={[{ label: 'A', value: 0 }, { label: 'B', value: -4 }, { label: 'C', value: Number.NaN }]} initialWidth={640} />,
            contains: ['eui-donut-chart-empty'],
            notContains: [svgPresent],
        },
        {
            name: 'reflects a controlled legend and selection',
            render: () => (
                <DonutChart data={data} initialWidth={640} hiddenSlices={['email']} onHiddenSlicesChange={noop} selectionMode="single" selectedKeys={['direct']} onSelectionChange={noop} />
            ),
            contains: [svgPresent, 'aria-pressed="false"', 'eui-donut-chart-slice-selected', 'Donut chart with 3 slices'],
        },
        {
            name: 'renders a static non-toggleable legend without animation',
            render: () => <DonutChart data={data} initialWidth={640} legendToggleable={false} legendValue="none" animate={false} showTooltip={false} />,
            contains: ['<ul class="eui-donut-chart-legend"'],
            notContains: ['aria-pressed', 'mask="url(#', 'eui-donut-chart-legend-value'],
        },
        {
            name: 'shows both the value and the share in the legend',
            render: () => <DonutChart data={data} initialWidth={640} legendValue="value-percent" />,
            contains: [svgPresent, 'eui-donut-chart-legend-value', '<span class="eui-donut-chart-legend-percent">42.9%</span>', '>420<'],
        },
    ],
};
