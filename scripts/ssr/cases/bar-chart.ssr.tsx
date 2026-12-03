import { BarChart } from '../../../src/components/bar-chart';
import type { BarChartDatum, BarChartSeries } from '../../../src/components/bar-chart';
import { countMatches, type SsrSuite } from '../ssr-harness';

const data: BarChartDatum[] = [
    { key: 'jan', label: 'January', values: { online: 42, store: 30, margin: 28.6 } },
    { key: 'feb', label: 'February', values: { online: -8, store: 33, margin: null }, color: 'secondary' },
    { key: 'mar', label: 'March', values: { online: 45, store: 0, margin: 24.4 } },
    { key: 'apr', label: 'April', values: { online: 52, store: 35, margin: 32.7 } },
];

const barSeries: BarChartSeries[] = [
    { key: 'online', label: 'Online', color: 'primary', pattern: 'stripes' },
    { key: 'store', label: 'In store', color: '#0d9488', stack: 'sales', opacity: 0.8 },
];

const comboSeries: BarChartSeries[] = [
    ...barSeries,
    { key: 'margin', label: 'Margin', type: 'line', axis: 'secondary', curve: 'smooth', area: true, dashed: true, marker: 'diamond', connectNulls: true },
];

const smallCounts: BarChartDatum[] = [
    { key: 'a', label: 'A', values: { online: 1 } },
    { key: 'b', label: 'B', values: { online: 2 } },
    { key: 'c', label: 'C', values: { online: 0 } },
];

const people: BarChartDatum[] = [
    { key: 'ada', label: 'Ada Lovelace', values: { online: 12 }, image: 'https://example.com/ada.png' },
    { key: 'alan', label: 'Alan Turing', values: { online: 9 }, image: { name: 'Alan Turing', shape: 'rounded' } },
    { key: 'grace', label: 'Grace Hopper', values: { online: 7 } },
];

const histogram: BarChartDatum[] = Array.from({ length: 6 }, (_, i) => ({ key: `b${i}`, label: `Bucket ${i}`, values: { online: 6 - i } }));
const axisLabels = /class="eui-chart-axis-labels eui-bar-chart-axis-labels"/;
const svgCategoryText = /class="eui-bar-chart-category"/;

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-bar-chart-svg"/;
const barPaths = /class="eui-bar-chart-bar[ "]/;

export const barChartSsr: SsrSuite = {
    component: 'BarChart',
    cases: [
        {
            name: 'renders a sized placeholder before it can measure its width',
            render: () => <BarChart data={data} series={barSeries} />,
            contains: ['height:240px', 'role="img"', 'aria-label="Bar chart with 4 categories and 2 series"', 'eui-bar-chart-legend'],
            notContains: [svgPresent, ': No data"', 'role="tooltip"', 'tabindex'],
        },
        {
            name: 'draws larger line areas behind smaller ones and every line above every area',
            render: () => (
                <BarChart
                    data={data}
                    series={[
                        { key: 'margin', label: 'Margin', type: 'line', area: true, color: '#0d9488' },
                        { key: 'online', label: 'Online', type: 'line', area: true, color: '#d97706' },
                    ]}
                    initialWidth={640}
                />
            ),
            contains: [svgPresent],
            assert: [
                (html) => {
                    const layer = html.slice(html.indexOf('eui-bar-chart-lines'));
                    return layer.indexOf('--eui-tone-base:#d97706') < layer.indexOf('--eui-tone-base:#0d9488') ? null : 'expected the larger Online area to be drawn first';
                },
                (html) => (html.lastIndexOf('class="eui-bar-chart-line-area') < html.indexOf('class="eui-bar-chart-line-path') ? null : 'expected every line after every area'),
            ],
        },
        {
            name: 'renders a fill-height chart that waits to measure its parent',
            render: () => <BarChart data={data} series={barSeries} height="fill" initialWidth={640} />,
            contains: ['eui-bar-chart-fill', 'role="img"', 'eui-bar-chart-legend'],
            notContains: [svgPresent, 'height:240px', 'role="tooltip"'],
        },
        {
            name: 'renders the full chart with initialWidth',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} showValues />,
            contains: [svgPresent, 'role="group"', 'aria-roledescription="bar chart"', 'tabindex="0"', '<table', '>January<', 'eui-bar-chart-value'],
            notContains: ['role="tooltip"'],
            assert: [(html) => (countMatches(html, barPaths) === 7 ? null : `expected 7 bars (one zero value skipped), got ${countMatches(html, barPaths)}`)],
        },
        ...(['vertical', 'horizontal'] as const).flatMap((orientation) =>
            (['grouped', 'stacked', 'percent'] as const).map((mode) => ({
                name: `renders ${orientation} ${mode} combo chart with every styling option`,
                render: () => (
                    <BarChart
                        data={data}
                        series={comboSeries}
                        orientation={orientation}
                        mode={mode}
                        initialWidth={720}
                        height={orientation === 'vertical' ? 320 : undefined}
                        barFill="gradient"
                        showBarBackground
                        barRadius={6}
                        barRadiusPosition="both"
                        barBorderWidth={1}
                        stackGap={2}
                        maxBarSize={40}
                        minBarLength={3}
                        colorBy="category"
                        negativeColor="danger"
                        reverseCategories
                        showValues
                        valueLabelPosition="inside-end"
                        stackLabels="both"
                        gridStyle="dotted"
                        showCategoryGrid
                        axisFontSize={11}
                        valueLabelFontSize={9}
                        legendPosition="right"
                        secondaryAxisLabel="Margin"
                        valueAxisLabel="Sales"
                        categoryAxisLabel="Month"
                        referenceLines={[{ value: 40, label: 'Target' }]}
                        referenceBands={[{ from: 20, to: 30, label: 'Normal', color: 'warning' }]}
                        formatCategory={(datum) => datum.label.slice(0, 3)}
                        formatSecondaryTick={(value) => `${value}%`}
                        animationDuration={400}
                        onBarClick={noop}
                        onCategoryClick={noop}
                        onHover={noop}
                        locale="en-US"
                    />
                ),
                contains: [
                    svgPresent,
                    'eui-bar-chart-body',
                    'eui-bar-chart-line-path',
                    'eui-bar-chart-line-area',
                    'eui-bar-chart-marker',
                    'eui-bar-chart-tick-secondary',
                    'eui-bar-chart-track',
                    'eui-bar-chart-grid-dotted',
                    'eui-bar-chart-reference-band',
                    'eui-bar-chart-swatch-line',
                    '--eui-bar-chart-duration:400ms',
                    '--eui-bar-chart-axis-font:11px',
                    'd:path(',
                    'transform:translate(',
                    'url(#',
                    '>Jan<',
                    '>Sales<',
                    '>Month<',
                ],
            })),
        ),
        {
            name: 'renders minimal spark bars with hidden axes',
            render: () => (
                <BarChart
                    data={data}
                    series={barSeries.slice(0, 1)}
                    initialWidth={300}
                    height={90}
                    showValueAxis={false}
                    showCategoryAxis={false}
                    showGrid={false}
                    showAxisLine={false}
                    showBaseline={false}
                    tooltipMode="bar"
                />
            ),
            contains: [svgPresent, 'eui-bar-chart-hit'],
            notContains: ['class="eui-bar-chart-tick"', 'class="eui-bar-chart-category"', 'eui-bar-chart-domain', 'eui-bar-chart-baseline', '<ul class="eui-bar-chart-legend"'],
        },
        {
            name: 'renders the loading skeleton',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} loading />,
            contains: ['aria-busy="true"', 'eui-bar-chart-skeleton', ': Loading"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message without data',
            render: () => <BarChart data={[]} series={barSeries} initialWidth={640} emptyMessage="Nothing yet" />,
            contains: ['Nothing yet', ': No data"'],
            notContains: [svgPresent],
        },
        {
            name: 'renders the empty message when every series is hidden',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} defaultHiddenSeries={['online', 'store']} />,
            contains: ['eui-bar-chart-empty', 'aria-pressed="false"'],
            notContains: [svgPresent],
        },
        {
            name: 'reflects a controlled legend',
            render: () => <BarChart data={data} series={comboSeries} initialWidth={640} hiddenSeries={['store']} onHiddenSeriesChange={noop} />,
            contains: [svgPresent, 'aria-pressed="false"', 'aria-pressed="true"', 'Bar chart with 4 categories and 2 series'],
        },
        {
            name: 'renders a non-toggleable legend for a single series',
            render: () => <BarChart data={data} series={barSeries.slice(0, 1)} initialWidth={640} showLegend legendToggleable={false} />,
            contains: ['<ul class="eui-bar-chart-legend"'],
            notContains: ['aria-pressed'],
        },
        ...(['start', 'center', 'end'] as const).map((legendAlign) => ({
            name: `aligns a top legend to the ${legendAlign}`,
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} legendAlign={legendAlign} />,
            contains: [svgPresent, `eui-bar-chart-legend-align-${legendAlign}`, '<ul class="eui-bar-chart-legend"'],
        })),
        {
            name: 'omits the alignment class when legendAlign is not set',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} legendPosition="bottom" />,
            contains: ['eui-bar-chart-legend-bottom'],
            notContains: ['eui-bar-chart-legend-align-'],
        },
        {
            name: 'keeps value ticks on whole numbers with integerTicks',
            render: () => <BarChart data={smallCounts} series={barSeries.slice(0, 1)} initialWidth={640} integerTicks />,
            contains: [svgPresent, '>1<', '>2<'],
            notContains: ['>0.5<', '>1.5<'],
        },
        {
            name: 'uses fractional ticks for small values without integerTicks',
            render: () => <BarChart data={smallCounts} series={barSeries.slice(0, 1)} initialWidth={640} />,
            contains: [svgPresent, '>0.5<'],
        },
        {
            name: 'shows category images with initials for missing images instead of axis text',
            render: () => <BarChart data={people} series={barSeries.slice(0, 1)} initialWidth={640} />,
            contains: [svgPresent, axisLabels, 'src="https://example.com/ada.png"', 'eui-avatar-shape-rounded', '>AT<', '>Grace Hopper<', 'eui-chart-axis-label-bottom'],
            notContains: [svgCategoryText, 'eui-chart-axis-label-clickable'],
            assert: [(html) => (countMatches(html, /class="eui-chart-axis-label eui-chart-axis-label-bottom/) === 3 ? null : 'expected one axis label per category')],
        },
        {
            name: 'makes category images clickable when onCategoryClick is set',
            render: () => <BarChart data={people} series={barSeries.slice(0, 1)} initialWidth={640} onCategoryClick={() => undefined} />,
            contains: [axisLabels, 'eui-chart-axis-label-clickable'],
            assert: [(html) => (countMatches(html, /eui-chart-axis-label-clickable/) === 3 ? null : 'expected every axis label to be clickable')],
        },
        {
            name: 'keeps the screen reader table inside a visually hidden wrapper',
            render: () => <BarChart data={people} series={barSeries.slice(0, 1)} initialWidth={640} />,
            contains: ['<div class="eui-visually-hidden"><table><caption>'],
            notContains: ['<table class="eui-visually-hidden">'],
        },
        {
            name: 'reserves the requested image size and shows the text under each image',
            render: () => <BarChart data={people} series={barSeries.slice(0, 1)} initialWidth={640} categoryImageSize={40} categoryImageShape="square" showCategoryImageLabel />,
            contains: [axisLabels, 'eui-avatar-shape-square', 'width:40px;height:40px', '>Ada Lovelace<'],
        },
        {
            name: 'places images left of the plot in horizontal charts',
            render: () => <BarChart data={people} series={barSeries.slice(0, 1)} orientation="horizontal" initialWidth={640} showCategoryImageLabel />,
            contains: [axisLabels, 'eui-chart-axis-label-left', '>Alan Turing<'],
            notContains: [svgCategoryText],
        },
        {
            name: 'renders custom category labels and falls back to the default for undefined',
            render: () => (
                <BarChart
                    data={people}
                    series={barSeries.slice(0, 1)}
                    initialWidth={640}
                    categoryLabelSize={56}
                    renderCategoryLabel={(context) =>
                        context.index === 0 ? (
                            <span data-custom-label={context.datum.key}>
                                {context.renderDefault()}
                                <b>{`#${context.index + 1} ${context.width > 0 ? 'sized' : 'empty'}`}</b>
                            </span>
                        ) : context.index === 1 ? null : undefined
                    }
                />
            ),
            contains: [axisLabels, 'data-custom-label="ada"', '>#1 sized<', 'src="https://example.com/ada.png"', '>Grace Hopper<', 'height:50px'],
            notContains: ['>AT<', svgCategoryText],
        },
        {
            name: 'renders custom labels for text-only categories',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} renderCategoryLabel={(context) => <i>{context.label.slice(0, 3)}</i>} />,
            contains: [axisLabels, '<i>Jan</i>', '<i>Apr</i>'],
            notContains: [svgCategoryText],
        },
        {
            name: 'keeps svg category text when no images or renderer are set',
            render: () => <BarChart data={data} series={barSeries} initialWidth={640} />,
            contains: [svgCategoryText],
            notContains: [axisLabels],
        },
        {
            name: 'draws category reference lines and bands with labels',
            render: () => (
                <BarChart
                    data={histogram}
                    series={barSeries.slice(0, 1)}
                    initialWidth={640}
                    categoryReferenceLines={[{ at: 1.25, label: 'Median 2d', color: 'danger' }, { at: 40, label: 'Out of range' }]}
                    categoryReferenceBands={[{ from: 0.5, to: 3.5, label: 'IQR', color: 'info' }]}
                />
            ),
            contains: [svgPresent, 'eui-bar-chart-category-references', '>Median 2d<', '>IQR<', 'eui-bar-chart-reference-dashed'],
            notContains: ['>Out of range<'],
            assert: [(html) => (countMatches(html, /class="eui-bar-chart-reference-band"/) === 1 ? null : 'expected one category band')],
        },
        {
            name: 'draws solid category reference lines in horizontal charts',
            render: () => <BarChart data={histogram} series={barSeries.slice(0, 1)} orientation="horizontal" initialWidth={640} categoryReferenceLines={[{ at: 2, label: 'Cutoff', dashed: false }]} />,
            contains: ['eui-bar-chart-category-references', '>Cutoff<'],
            notContains: ['eui-bar-chart-reference-dashed'],
        },
    ],
};
