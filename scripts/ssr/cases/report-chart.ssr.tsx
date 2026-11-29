import type React from 'react';

import type { ChartComponentProps, ChartType } from '../../../src/components/report-builder/report-definition-types';
import { ChartFrame } from '../../../src/components/report-builder/viewer/ChartFrame';
import type { ReportChartProps } from '../../../src/components/report-builder/viewer/charts/chart-common';
import { ReportBarChart } from '../../../src/components/report-builder/viewer/charts/ReportBarChart';
import { ReportLineChart } from '../../../src/components/report-builder/viewer/charts/ReportLineChart';
import { ReportPieChart } from '../../../src/components/report-builder/viewer/charts/ReportPieChart';
import { ReportPolarAreaChart } from '../../../src/components/report-builder/viewer/charts/ReportPolarAreaChart';
import { ReportRadarChart } from '../../../src/components/report-builder/viewer/charts/ReportRadarChart';
import { ReportScatterChart } from '../../../src/components/report-builder/viewer/charts/ReportScatterChart';
import type { SsrSuite } from '../ssr-harness';

const rows = [
    { region: 'North', category: 'Tools', revenue: 4200, cost: 2100, units: 12 },
    { region: 'South', category: 'Tools', revenue: 3100, cost: 1800, units: 9 },
    { region: 'North', category: 'Parts', revenue: 2600, cost: 1500, units: 15 },
    { region: 'East', category: 'Parts', revenue: 1900, cost: 900, units: 6 },
];

const categorical: ChartComponentProps = { datasourceId: 'ds', xAxisField: 'region', yAxisField: 'revenue', aggregation: 'sum', valueFormat: 'currency', locale: 'en-US' };
const slices: ChartComponentProps = { datasourceId: 'ds', labelField: 'region', valueField: 'revenue', aggregation: 'sum', showDataLabels: true, locale: 'en-US' };
const points: ChartComponentProps = { datasourceId: 'ds', xAxisField: 'units', yAxisField: 'revenue', radiusField: 'cost', seriesField: 'category', locale: 'en-US' };

const renderChart = (View: React.FC<ReportChartProps>, type: ChartType, p: ChartComponentProps, loading = false) => (
    <ChartFrame p={p} title="Revenue" subtitle="By region" style={{}}>
        {(height) => <View type={type} p={p} rows={loading ? [] : rows} label="Revenue chart" height={height} loading={loading} exportMode={false} />}
    </ChartFrame>
);

export const reportChartSsr: SsrSuite = {
    component: 'ReportChart',
    cases: [
        { name: 'renders a bar chart from report rows', render: () => renderChart(ReportBarChart, 'chart-bar', categorical), contains: ['eui-rv-chart', 'eui-bar-chart', 'Revenue'] },
        {
            name: 'renders a stacked bar chart split by seriesField',
            render: () => renderChart(ReportBarChart, 'chart-stacked-bar', { ...categorical, seriesField: 'category', tooltipShowTotal: true }),
            contains: ['eui-bar-chart'],
        },
        { name: 'renders a horizontal bar chart', render: () => renderChart(ReportBarChart, 'chart-horizontal-bar', categorical), contains: ['eui-bar-chart'] },
        { name: 'renders a line chart', render: () => renderChart(ReportLineChart, 'chart-line', { ...categorical, curve: 'smooth', markers: 'always' }), contains: ['eui-line-chart'] },
        { name: 'renders an area chart', render: () => renderChart(ReportLineChart, 'chart-area', { ...categorical, areaFill: true }), contains: ['eui-line-chart'] },
        { name: 'renders a pie chart with a bottom legend', render: () => renderChart(ReportPieChart, 'chart-pie', slices), contains: ['eui-donut-chart', 'eui-donut-chart-legend-bottom'] },
        { name: 'renders a donut chart', render: () => renderChart(ReportPieChart, 'chart-donut', { ...slices, innerRadius: 70, legendPosition: 'right' }), contains: ['eui-donut-chart-legend-right'] },
        { name: 'renders a polar area chart', render: () => renderChart(ReportPolarAreaChart, 'chart-polar-area', slices), contains: ['eui-polar-area-chart'] },
        {
            name: 'renders a radar chart',
            render: () => renderChart(ReportRadarChart, 'chart-radar', { ...categorical, xAxisField: 'category', labelField: 'category', seriesField: 'region' }),
            contains: ['eui-radar-chart'],
        },
        { name: 'renders a scatter chart', render: () => renderChart(ReportScatterChart, 'chart-scatter', { ...points, trendline: true }), contains: ['eui-scatter-chart'] },
        { name: 'renders a bubble chart', render: () => renderChart(ReportScatterChart, 'chart-bubble', points), contains: ['eui-scatter-chart'] },
        { name: 'renders the loading state', render: () => renderChart(ReportBarChart, 'chart-bar', categorical, true), contains: ['eui-bar-chart'] },
        {
            name: 'renders a fixed aspect ratio frame',
            render: () => renderChart(ReportPieChart, 'chart-donut', { ...slices, aspectRatio: 1.5 }),
            contains: ['eui-rv-chart-body'],
        },
    ],
};
