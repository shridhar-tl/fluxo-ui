import React, { useCallback, useMemo } from 'react';

import type { ListItem } from '../../../../types';
import { useBuilderDatasources } from '../../builder-hooks';
import { useReportBuilderContext } from '../../report-builder-context';
import type { ReportBuilderState } from '../../report-builder-types';
import { updateComponentInTree } from '../../report-component-helpers';
import type { ChartComponentProps, ChartType, ReportComponent, VariableConfig } from '../../report-definition-types';
import { chartTypeLabels, hasCartesianAxes, hasRadialAxis, isPointType, isRadarType, usesLabelValueFields } from './chart/chart-panel-options';
import { ChartAxesTab } from './chart/ChartAxesTab';
import { ChartBehaviorTab } from './chart/ChartBehaviorTab';
import { ChartDataTab } from './chart/ChartDataTab';
import { ChartLabelsTab } from './chart/ChartLabelsTab';
import { ChartSeriesTab } from './chart/ChartSeriesTab';
import { ChartStyleTab } from './chart/ChartStyleTab';
import { PropsTabs } from './PropsTabs';

interface Props {
    component: ReportComponent;
}

function remapFieldsForType(p: ChartComponentProps, from: ChartType, to: ChartType): Partial<ChartComponentProps> {
    const fromSlices = usesLabelValueFields(from);
    const toSlices = usesLabelValueFields(to);
    const patch: Partial<ChartComponentProps> = {};
    if (fromSlices && !toSlices) {
        patch.xAxisField = p.xAxisField || p.labelField;
        patch.yAxisField = p.yAxisField || p.valueField;
        if (isRadarType(to)) patch.labelField = p.labelField;
    } else if (!fromSlices && toSlices) {
        patch.labelField = isRadarType(from) ? p.labelField || p.xAxisField : p.xAxisField;
        patch.valueField = p.valueField || p.yAxisField;
    } else if (isRadarType(to) && !isRadarType(from)) {
        patch.labelField = p.xAxisField;
    }
    if (isPointType(to) !== isPointType(from) && p.aggregation === 'none') patch.aggregation = undefined;
    if (to === 'chart-stacked-bar' && p.stackMode === 'none') patch.stackMode = undefined;
    if ((to === 'chart-bar' || to === 'chart-horizontal-bar') && from === 'chart-stacked-bar' && p.stackMode === undefined) patch.stackMode = 'stacked';
    return patch;
}

export const ChartPropsPanel: React.FC<Props> = ({ component }) => {
    const { store } = useReportBuilderContext();
    const datasources = useBuilderDatasources();
    const p = component.props as unknown as ChartComponentProps;
    const chartType = component.type as ChartType;

    const mutate = useCallback(
        (fn: (c: ReportComponent) => ReportComponent) => {
            store.setState((prev: ReportBuilderState) => ({
                ...prev,
                definition: {
                    ...prev.definition,
                    components: updateComponentInTree(prev.definition.components, component.id, fn),
                    metadata: { ...prev.definition.metadata, updatedAt: new Date().toISOString() },
                },
            }));
        },
        [store, component.id],
    );

    const update = useCallback((patch: Partial<ChartComponentProps>) => mutate((c) => ({ ...c, props: { ...c.props, ...patch } })), [mutate]);
    const updateStyles = useCallback((patch: Record<string, unknown>) => mutate((c) => ({ ...c, styles: { ...c.styles, ...patch } })), [mutate]);
    const handleVariablesChange = useCallback((variables: VariableConfig[]) => mutate((c) => ({ ...c, variables: variables.length > 0 ? variables : undefined })), [mutate]);

    const handleTypeChange = useCallback(
        (next: ChartType) => {
            if (next === chartType) return;
            mutate((c) => {
                const current = c.props as unknown as ChartComponentProps;
                return { ...c, type: next, props: { ...c.props, ...remapFieldsForType(current, chartType, next) } };
            });
        },
        [mutate, chartType],
    );

    const dsOptions: ListItem[] = useMemo(() => [{ value: '', label: '— Select —' }, ...datasources.map((ds) => ({ value: ds.id, label: ds.name }))], [datasources]);

    const tabs = useMemo(() => {
        const tabProps = { chartType, p, update };
        const result = [
            { id: 'data', label: 'Data', render: () => <ChartDataTab {...tabProps} dsOptions={dsOptions} onTypeChange={handleTypeChange} /> },
            { id: 'series', label: 'Colors', render: () => <ChartSeriesTab {...tabProps} /> },
            { id: 'labels', label: 'Labels', render: () => <ChartLabelsTab {...tabProps} /> },
        ];
        if (hasCartesianAxes(chartType) || hasRadialAxis(chartType)) result.push({ id: 'axes', label: 'Axes', render: () => <ChartAxesTab {...tabProps} /> });
        result.push({ id: 'style', label: 'Style', render: () => <ChartStyleTab {...tabProps} /> });
        result.push({
            id: 'behavior',
            label: 'Behavior',
            render: () => <ChartBehaviorTab component={component} p={p} update={update} updateStyles={updateStyles} onVariablesChange={handleVariablesChange} />,
        });
        return result;
    }, [chartType, p, update, updateStyles, dsOptions, component, handleVariablesChange, handleTypeChange]);

    return (
        <div className="eui-rb-props-section">
            <div className="eui-rb-props-section-title">{chartTypeLabels[chartType] ?? 'Chart'}</div>
            <PropsTabs tabs={tabs} storageKey={`rb-chart-tab-${component.id}`} />
        </div>
    );
};
