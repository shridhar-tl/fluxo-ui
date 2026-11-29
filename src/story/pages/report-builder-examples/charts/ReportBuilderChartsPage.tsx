import React, { useMemo } from 'react';
import PageLayout from '../../../PageLayout';
import type { SectionNavItem } from '../../../SectionNav';
import { LiveExampleViewer, type ExpressionHighlight } from '../shared/LiveExampleViewer';
import { buildBarFamilyDefinition } from './definitions/bar-family-definition';
import { buildLineAreaDefinition } from './definitions/line-area-definition';
import { buildPieDonutDefinition } from './definitions/pie-donut-definition';
import { buildPolarRadarDefinition } from './definitions/polar-radar-definition';
import { buildScatterBubbleDefinition } from './definitions/scatter-bubble-definition';

const sectionNavItems: SectionNavItem[] = [
    { id: 'overview', title: 'Overview', description: 'Eleven chart types' },
    { id: 'bar-family', title: 'Bar family', description: 'Bar, horizontal, stacked' },
    { id: 'line-area', title: 'Line & Area', description: 'Curves, markers, fill' },
    { id: 'pie-donut', title: 'Pie & Donut', description: 'Hole size, labels, colors' },
    { id: 'polar-radar', title: 'Polar & Radar', description: 'Radial axes' },
    { id: 'scatter-bubble', title: 'Scatter & Bubble', description: 'Point sizing' },
    { id: 'defaults', title: 'Defaults', description: 'Aggregation and safety' },
];

const barHighlights: ExpressionHighlight[] = [
    {
        label: 'Split into series with seriesField',
        expression: "seriesField: 'category'",
        explanation:
            "On the stacked bar, seriesField splits the single yAxisField into one series per distinct value of the field. The stacked bar type stacks those series; stackMode: 'percent' scales each stack to 100%.",
    },
    {
        label: 'Value and axis formats',
        expression: "valueFormat: 'currency', valueDecimals: 0, yAxis: { format: 'short' }",
        explanation:
            'valueFormat formats tooltips and data labels. Each axis has its own format, so ticks can stay compact (12K) while tooltips show full currency values.',
    },
    {
        label: 'Bar spacing and shape',
        expression: "barRadius: 6, barGap: 0.35, barFill: 'gradient'",
        explanation:
            'barGap is the share of each category slot left empty (0 to 0.9). groupGap sets the space between bars in the same group. barRadius rounds the bar ends.',
    },
    {
        label: 'Reference line',
        expression: "referenceLines: [{ value: 6000, label: 'Target', lineStyle: 'dashed' }]",
        explanation: 'Reference lines mark a fixed value across the plot, such as a target or a threshold.',
    },
];

const lineHighlights: ExpressionHighlight[] = [
    {
        label: 'Curve shape',
        expression: "curve: 'smooth' | 'linear' | 'step'",
        explanation: 'smooth draws a curve that never overshoots the data, linear joins points with straight segments, and step draws a staircase.',
    },
    {
        label: 'Markers',
        expression: "markers: 'always' | 'hover' | 'never', markerShape: 'diamond', markerSize: 6",
        explanation: 'Markers can stay visible, appear only on hover, or stay hidden. Shape and size apply to every series unless a series sets its own marker.',
    },
    {
        label: 'Area fill',
        expression: 'areaFill: true, areaOpacity: 0.35',
        explanation: 'The area chart fills under each line by default. areaGradient fades the fill towards the axis.',
    },
];

const pieHighlights: ExpressionHighlight[] = [
    {
        label: 'Donut hole',
        expression: 'innerRadius: 70',
        explanation: 'innerRadius is the hole size as a percentage of the radius. A pie has no hole; a donut uses 60 when innerRadius is not set.',
    },
    {
        label: 'Color palette',
        expression: "colors: ['#6366f1', '#10b981', '#f59e0b', '#ef4444']",
        explanation: 'An explicit palette cycles through each slice in order. Without it the chart uses the theme palette.',
    },
    {
        label: 'Slice labels',
        expression: "showDataLabels: true, sliceLabelContent: 'percent'",
        explanation: 'Slice labels can show the percentage, the value, the label or a combination. sliceLabelPosition places them inside or outside the slices.',
    },
    {
        label: 'Slice spacing',
        expression: 'padAngle: 1.5, cornerRadius: 4',
        explanation: 'padAngle adds a gap between slices in degrees, and cornerRadius rounds the slice corners.',
    },
];

const polarHighlights: ExpressionHighlight[] = [
    {
        label: 'Radar with series',
        expression: "xAxisField: 'category', yAxisField: 'revenue', seriesField: 'region'",
        explanation: 'Category becomes the spoke labels, revenue the distance from the center, and each region an overlaid shape.',
    },
    {
        label: 'Radial axis',
        expression: "rAxis: { gridDisplay: true, tickCount: 4, format: 'short' }",
        explanation: 'rAxis controls the radial scale: the number of rings, the tick format and the minimum and maximum values.',
    },
    {
        label: 'Radar shape',
        expression: "radarShape: 'circle', curve: 'linear', fillOpacity: 0.18",
        explanation: 'The grid can be a polygon or a circle, and the outlines can be straight or smooth.',
    },
];

const scatterHighlights: ExpressionHighlight[] = [
    {
        label: 'One point per row',
        expression: "xAxisField: 'units', yAxisField: 'revenue'",
        explanation: 'Scatter and bubble charts plot every row as a point, so the data is never aggregated.',
    },
    {
        label: 'Trend line',
        expression: 'trendline: true',
        explanation: 'Draws a least-squares line through each series to show its direction.',
    },
    {
        label: 'Bubble size',
        expression: "radiusField: 'cost', bubbleMinSize: 6, bubbleMaxSize: 32",
        explanation: 'radiusField sets the size of each bubble. The smallest value maps to bubbleMinSize pixels and the largest to bubbleMaxSize.',
    },
];

const ReportBuilderChartsPage: React.FC = () => {
    const barDef = useMemo(() => buildBarFamilyDefinition(), []);
    const lineDef = useMemo(() => buildLineAreaDefinition(), []);
    const pieDef = useMemo(() => buildPieDonutDefinition(), []);
    const polarDef = useMemo(() => buildPolarRadarDefinition(), []);
    const scatterDef = useMemo(() => buildScatterBubbleDefinition(), []);

    return (
        <PageLayout sectionNavItems={sectionNavItems}>
            <div id="overview">
                <h1 style={{ color: 'var(--eui-text)' }} className="text-2xl md:text-4xl font-bold mb-4">
                    Charts
                </h1>
                <p style={{ color: 'var(--eui-text-muted)' }} className="text-base md:text-lg mb-3">
                    Eleven chart types rendered with FluxoUI charts. Every option is a typed prop, titles accept
                    expressions through the same <code>fx</code> toggle used everywhere else in the builder, and each
                    chart includes an accessible data table for screen readers.
                </p>
                <p style={{ color: 'var(--eui-text-muted)' }} className="text-sm mb-3">
                    Each section renders a live <code>ReportViewer</code>. Open the <em>Definition</em> tab to copy the
                    JSON; open <em>Expressions</em> to see the key props called out.
                </p>
            </div>

            <section id="bar-family" className="scroll-mt-8">
                <LiveExampleViewer
                    title="Bar family"
                    description="Bar, horizontal bar and stacked bar. The stacked bar uses seriesField to split one value field into a series per category."
                    definition={barDef}
                    highlights={barHighlights}
                    height={780}
                />
            </section>

            <section id="line-area" className="scroll-mt-8">
                <LiveExampleViewer
                    title="Line & Area"
                    description="The same data drawn two ways. curve, markers and areaFill control the look."
                    definition={lineDef}
                    highlights={lineHighlights}
                    height={600}
                />
            </section>

            <section id="pie-donut" className="scroll-mt-8">
                <LiveExampleViewer
                    title="Pie & Donut"
                    description="labelField + valueField. innerRadius sets the donut hole; slice labels, gaps and colors are configurable."
                    definition={pieDef}
                    highlights={pieHighlights}
                    height={700}
                />
            </section>

            <section id="polar-radar" className="scroll-mt-8">
                <LiveExampleViewer
                    title="Polar & Radar"
                    description="Polar uses label/value like a pie. Radar uses x/y/series like a bar chart but on a radial axis."
                    definition={polarDef}
                    highlights={polarHighlights}
                    height={720}
                />
            </section>

            <section id="scatter-bubble" className="scroll-mt-8">
                <LiveExampleViewer
                    title="Scatter & Bubble"
                    description="Two numeric axes. Bubble adds a size dimension through radiusField."
                    definition={scatterDef}
                    highlights={scatterHighlights}
                    height={760}
                />
            </section>

            <section id="defaults" className="scroll-mt-8">
                <h2 style={{ color: 'var(--eui-text)' }} className="text-2xl font-semibold mb-3">
                    Defaults worth knowing
                </h2>
                <ul style={{ color: 'var(--eui-text-muted)', fontSize: 13, lineHeight: 1.6, paddingLeft: 20, listStyleType: 'disc' }}>
                    <li>
                        <strong>Aggregation defaults.</strong> Bar / line / area / pie / donut / polar / radar default
                        to <code>&apos;sum&apos;</code> and group rows by xAxisField / labelField. Scatter and bubble
                        always plot one point per row.
                    </li>
                    <li>
                        <strong>Pre-aggregated data.</strong> Pass <code>aggregation: &apos;none&apos;</code> explicitly
                        when your datasource already returns one row per data point.
                    </li>
                    <li>
                        <strong>Series palette.</strong> If <code>colors</code> is omitted, the chart uses a built-in
                        theme palette that adapts to dark mode via CSS variables.
                    </li>
                    <li>
                        <strong>Every chart supports drill-through.</strong> Set <code>onDrillThrough</code> on the
                        chart props to the target variable name; the clicked slice / point / bar writes its source row
                        into <code>Variables.&lt;name&gt;</code>.
                    </li>
                </ul>
            </section>
        </PageLayout>
    );
};

export default ReportBuilderChartsPage;
