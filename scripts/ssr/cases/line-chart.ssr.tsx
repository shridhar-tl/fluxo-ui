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

const smallCounts: LineChartDatum[] = [
    { key: 'a', x: 'A', values: { online: 1 } },
    { key: 'b', x: 'B', values: { online: 2 } },
    { key: 'c', x: 'C', values: { online: 0 } },
];

const manyDays: LineChartDatum[] = Array.from({ length: 60 }, (_, i) => ({ key: `d${i}`, x: `day-${i}`, label: `D${i}`, values: { online: i % 9 } }));

const noop = () => undefined;
const svgPresent = /<svg[^>]*class="eui-line-chart-svg"/;
const linePaths = /class="eui-line-chart-path[ "]/g;
const axisLabels = /class="eui-chart-axis-labels eui-line-chart-axis-labels"/;
const people: LineChartDatum[] = [
    { key: 'ada', x: 'Ada Lovelace', values: { online: 12 }, image: 'https://example.com/ada.png' },
    { key: 'alan', x: 'Alan Turing', values: { online: 9 }, image: { name: 'Alan Turing', shape: 'square' } },
    { key: 'grace', x: 'Grace Hopper', values: { online: 7 } },
];
const xTickTexts = (html: string): string[] => Array.from(html.matchAll(/class="eui-line-chart-x-tick[^"]*"[^>]*>([^<]*)</g), (match) => match[1]);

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
        ...(['start', 'center', 'end'] as const).map((legendAlign) => ({
            name: `aligns a top legend to the ${legendAlign}`,
            render: () => <LineChart data={data} series={series} initialWidth={640} legendAlign={legendAlign} />,
            contains: [svgPresent, `eui-line-chart-legend-align-${legendAlign}`, '<ul class="eui-line-chart-legend"'],
        })),
        {
            name: 'omits the alignment class when legendAlign is not set',
            render: () => <LineChart data={data} series={series} initialWidth={640} legendPosition="bottom" />,
            contains: ['eui-line-chart-legend-bottom'],
            notContains: ['eui-line-chart-legend-align-'],
        },
        {
            name: 'keeps y ticks on whole numbers with integerTicks',
            render: () => <LineChart data={smallCounts} series={series.slice(0, 1)} initialWidth={640} integerTicks />,
            contains: [svgPresent, '>1<', '>2<'],
            notContains: ['>0.5<', '>1.5<'],
        },
        {
            name: 'uses fractional y ticks for small values without integerTicks',
            render: () => <LineChart data={smallCounts} series={series.slice(0, 1)} initialWidth={640} />,
            contains: [svgPresent, '>0.5<'],
        },
        {
            name: 'caps category labels with xTickCount while plotting every point',
            render: () => <LineChart data={manyDays} series={series.slice(0, 1)} initialWidth={1600} xAxisType="category" xTickCount={6} xLabelRotation={0} />,
            contains: [svgPresent],
            assert: [
                (html) => {
                    const labels = xTickTexts(html).join(',');
                    return labels === 'D0,D10,D20,D30,D40,D50' ? null : `expected labels D0..D50 every 10, got ${labels}`;
                },
                (html) => (countMatches(html, linePaths) === 1 ? null : `expected one line path, got ${countMatches(html, linePaths)}`),
            ],
        },
        {
            name: 'makes category x labels clickable when onIndexClick is set',
            render: () => <LineChart data={people} series={series.slice(0, 1)} initialWidth={640} onIndexClick={() => undefined} />,
            contains: [axisLabels, 'eui-chart-axis-label-clickable', '<div class="eui-visually-hidden"><table>'],
        },
        {
            name: 'shows images on a category x axis in place of tick text',
            render: () => <LineChart data={people} series={series.slice(0, 1)} initialWidth={640} showXImageLabel />,
            contains: [svgPresent, axisLabels, 'src="https://example.com/ada.png"', 'eui-avatar-shape-square', '>AT<', '>Grace Hopper<'],
            assert: [(html) => (xTickTexts(html).length === 0 ? null : 'expected no svg x tick text')],
        },
        {
            name: 'renders custom x labels on a time axis with the tick context',
            render: () => (
                <LineChart
                    data={timeData}
                    series={timeSeries}
                    initialWidth={960}
                    xLabelSize={30}
                    renderXLabel={(context) => <em data-tick={context.datum === null ? 'time' : 'row'}>{context.label}</em>}
                />
            ),
            contains: [svgPresent, axisLabels, 'data-tick="time"', 'height:24px'],
            notContains: ['data-tick="row"'],
            assert: [(html) => (countMatches(html, /data-tick="time"/) > 2 ? null : 'expected several custom time ticks')],
        },
        {
            name: 'passes the row to custom labels on a category axis',
            render: () => <LineChart data={people} series={series.slice(0, 1)} initialWidth={640} renderXLabel={(context) => <em data-row={context.datum?.key}>{context.datumIndex}</em>} />,
            contains: [axisLabels, 'data-row="ada"', 'data-row="grace"'],
        },
        {
            name: 'labels every category that fits when xTickCount is not set',
            render: () => <LineChart data={manyDays} series={series.slice(0, 1)} initialWidth={1600} xAxisType="category" xLabelRotation={0} />,
            contains: [svgPresent],
            assert: [(html) => (xTickTexts(html).length > 6 ? null : `expected more than 6 x labels, got ${xTickTexts(html).length}`)],
        },
    ],
};
