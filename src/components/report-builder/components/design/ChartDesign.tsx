import React, { useMemo } from 'react';

import { useBuilderDatasources } from '../../builder-hooks';
import type { ChartComponentProps, ChartType, ReportComponent } from '../../report-definition-types';
import { ChartFrame } from '../../viewer/ChartFrame';
import type { ReportChartProps } from '../../viewer/charts/chart-common';
import { ReportBarChart } from '../../viewer/charts/ReportBarChart';
import { ReportLineChart } from '../../viewer/charts/ReportLineChart';
import { ReportPieChart } from '../../viewer/charts/ReportPieChart';
import { ReportPolarAreaChart } from '../../viewer/charts/ReportPolarAreaChart';
import { ReportRadarChart } from '../../viewer/charts/ReportRadarChart';
import { ReportScatterChart } from '../../viewer/charts/ReportScatterChart';
import { buildSampleChart } from './chart-sample-data';

interface Props {
    component: ReportComponent;
}

const chartViews: Record<ChartType, React.FC<ReportChartProps>> = {
    'chart-bar': ReportBarChart,
    'chart-horizontal-bar': ReportBarChart,
    'chart-stacked-bar': ReportBarChart,
    'chart-line': ReportLineChart,
    'chart-area': ReportLineChart,
    'chart-pie': ReportPieChart,
    'chart-donut': ReportPieChart,
    'chart-polar-area': ReportPolarAreaChart,
    'chart-radar': ReportRadarChart,
    'chart-scatter': ReportScatterChart,
    'chart-bubble': ReportScatterChart,
};

const chartLabels: Record<ChartType, string> = {
    'chart-bar': 'Bar Chart',
    'chart-horizontal-bar': 'Horizontal Bar',
    'chart-stacked-bar': 'Stacked Bar',
    'chart-line': 'Line Chart',
    'chart-area': 'Area Chart',
    'chart-pie': 'Pie Chart',
    'chart-donut': 'Donut Chart',
    'chart-polar-area': 'Polar Area',
    'chart-radar': 'Radar Chart',
    'chart-scatter': 'Scatter Plot',
    'chart-bubble': 'Bubble Chart',
};

const maxPreviewHeight = 320;

function isChartType(type: string): type is ChartType {
    return type in chartViews;
}

function displayText(value: string | undefined): string {
    if (!value) return '';
    return value.startsWith('=') ? 'ƒx expression' : value;
}

export const ChartDesign: React.FC<Props> = ({ component }) => {
    const p = component.props as unknown as ChartComponentProps;
    const datasources = useBuilderDatasources();
    const ds = datasources.find((d) => d.id === p.datasourceId);
    const type = isChartType(component.type) ? component.type : 'chart-bar';
    const View = chartViews[type];

    const sample = useMemo(() => buildSampleChart(type, { ...p, tooltipEnabled: false, onDrillThrough: undefined }), [type, p]);
    const previewProps = useMemo<ChartComponentProps>(
        () => ({ ...sample.props, height: Math.min(p.height ?? 260, maxPreviewHeight), aspectRatio: undefined }),
        [sample.props, p.height],
    );

    return (
        <div className="eui-rb-chart-design">
            <div className="eui-rb-chart-design-meta">
                <span className="eui-rb-chart-design-type">{chartLabels[type]}</span>
                <span className="eui-rb-chart-design-source">{ds ? ds.name : p.datasourceId ? 'Datasource not found' : 'No datasource'} · sample data</span>
            </div>
            <div className="eui-rb-chart-design-preview" aria-hidden="true">
                <ChartFrame p={previewProps} title={displayText(p.title)} subtitle={displayText(p.subtitle)} style={{}}>
                    {(height) => <View type={type} p={previewProps} rows={sample.rows} label={chartLabels[type]} height={height} loading={false} exportMode />}
                </ChartFrame>
            </div>
        </div>
    );
};
