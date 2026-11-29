import React, { useCallback, useMemo } from 'react';

import type { Row } from '../data/value-utils';
import type { ExpressionContext } from '../expression/expression-types';
import type { ChartComponentProps, ChartType, ReportComponent } from '../report-definition-types';
import { ChartFrame } from './ChartFrame';
import type { ReportChartProps } from './charts/chart-common';
import { ReportBarChart } from './charts/ReportBarChart';
import { ReportLineChart } from './charts/ReportLineChart';
import { ReportPieChart } from './charts/ReportPieChart';
import { ReportPolarAreaChart } from './charts/ReportPolarAreaChart';
import { ReportRadarChart } from './charts/ReportRadarChart';
import { ReportScatterChart } from './charts/ReportScatterChart';
import { useEvaluatedString, useEvaluatedBoolean } from './useExpressionValue';
import { useViewerContext, buildExpressionDatasources } from './ViewerExpressionContext';

interface Props {
    component: ReportComponent;
    styleCss: React.CSSProperties;
}

const emptyRows: Row[] = [];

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

const chartNames: Record<ChartType, string> = {
    'chart-bar': 'Bar chart',
    'chart-horizontal-bar': 'Horizontal bar chart',
    'chart-stacked-bar': 'Stacked bar chart',
    'chart-line': 'Line chart',
    'chart-area': 'Area chart',
    'chart-pie': 'Pie chart',
    'chart-donut': 'Donut chart',
    'chart-polar-area': 'Polar area chart',
    'chart-radar': 'Radar chart',
    'chart-scatter': 'Scatter chart',
    'chart-bubble': 'Bubble chart',
};

function isChartType(type: string): type is ChartType {
    return type in chartViews;
}

export const ChartRenderer: React.FC<Props> = ({ component, styleCss }) => {
    const viewerCtx = useViewerContext();
    const p = component.props as unknown as ChartComponentProps;
    const { datasources, datasourceConfigs, onDrillThrough } = viewerCtx;
    const drillVariable = p.onDrillThrough;

    const rows = useMemo<Row[]>(() => {
        if (!p.datasourceId) return emptyRows;
        const cfg = datasourceConfigs.find((d) => d.id === p.datasourceId);
        return cfg && datasources[cfg.name] ? datasources[cfg.name].rows : emptyRows;
    }, [p.datasourceId, datasources, datasourceConfigs]);

    const exprCtx: ExpressionContext = useMemo(
        () => ({
            datasources: buildExpressionDatasources(datasources),
            parameters: viewerCtx.parameters,
            variables: viewerCtx.variables,
            builtInFields: viewerCtx.builtInFields,
        }),
        [datasources, viewerCtx.parameters, viewerCtx.variables, viewerCtx.builtInFields],
    );

    const title = useEvaluatedString(p.title, exprCtx);
    const subtitle = useEvaluatedString(p.subtitle, exprCtx);
    const hidden = useEvaluatedBoolean(p.hidden, exprCtx, false);

    const handleDrill = useCallback(
        (row: Row) => {
            if (drillVariable && onDrillThrough) onDrillThrough(drillVariable, row);
        },
        [drillVariable, onDrillThrough],
    );

    if (hidden || !isChartType(component.type)) return null;

    const type = component.type;
    const View = chartViews[type];
    const loading = Boolean(p.datasourceId) && viewerCtx.loadingDatasources.size > 0;
    const label = title || chartNames[type];

    return (
        <ChartFrame p={p} title={title} subtitle={subtitle} style={styleCss}>
            {(height) => (
                <View
                    type={type}
                    p={p}
                    rows={rows}
                    label={label}
                    height={height}
                    loading={loading}
                    exportMode={Boolean(viewerCtx.exportMode)}
                    onDrill={drillVariable && onDrillThrough ? handleDrill : undefined}
                />
            )}
        </ChartFrame>
    );
};
