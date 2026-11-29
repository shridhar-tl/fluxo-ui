import React, { useId } from 'react';

import type { ListItem } from '../../../../../types';
import { Dropdown } from '../../../../Dropdown';
import { useDatasourceFieldPaths } from '../../../builder-hooks';
import type { ChartAggregation, ChartSortOrder, ChartType } from '../../../report-definition-types';
import { CollapsibleSection } from '../CollapsibleCard';
import { FieldPathInput } from '../FieldPathInput';
import {
    aggregationOptions,
    chartTypeOptions,
    isBarType,
    isCategoryType,
    isPointType,
    isRadarType,
    isSliceType,
    sortOptions,
    usesLabelValueFields,
    type ChartTabProps,
} from './chart-panel-options';
import { FieldShell, NumberField, SelectField, SliderField, TextField } from './ChartPanelFields';

interface ChartDataTabProps extends ChartTabProps {
    dsOptions: ListItem[];
    onTypeChange: (type: ChartType) => void;
}

interface FieldInputProps {
    label: string;
    value: string | undefined;
    onChange: (value: string | undefined) => void;
    fieldPaths: string[];
    hint?: string;
    error?: string | null;
}

const FieldInput: React.FC<FieldInputProps> = ({ label, value, onChange, fieldPaths, hint, error }) => {
    const id = useId();
    return (
        <div className="eui-rb-prop-field">
            <label className="eui-rb-prop-field-label" htmlFor={id}>
                {label}
            </label>
            <FieldPathInput id={id} value={value ?? ''} onChange={(v) => onChange(v.trim() ? v : undefined)} fieldPaths={fieldPaths} ariaLabel={label} placeholder="Choose a field" />
            {error ? <span className="eui-rb-ds-config-error">{error}</span> : hint && <span className="eui-rb-prop-hint">{hint}</span>}
        </div>
    );
};

const percent = (value: number): string => `${Math.round(value * 100)}%`;

export const ChartDataTab: React.FC<ChartDataTabProps> = ({ chartType, p, update, dsOptions, onTypeChange }) => {
    const fieldPaths = useDatasourceFieldPaths(p.datasourceId || undefined);
    const hasSeries = (p.series ?? []).some((s) => (s.valueField || s.yField || '').trim());
    const points = isPointType(chartType);
    const radar = isRadarType(chartType);

    return (
        <>
            <SelectField label="Chart type" options={chartTypeOptions} value={chartType} onChange={(v) => onTypeChange(v as ChartType)} hint="Field mappings carry over when you switch." />

            <FieldShell label="Datasource">
                <Dropdown options={dsOptions} value={p.datasourceId ?? ''} onChange={(e) => update({ datasourceId: String(e.value ?? '') })} size="sm" ariaLabel="Datasource" />
            </FieldShell>
            {!p.datasourceId && <span className="eui-rb-ds-config-error">Choose the datasource the chart plots.</span>}

            {isCategoryType(chartType) && (
                <>
                    <FieldInput
                        label={radar ? 'Axis field' : isBarType(chartType) ? 'Category field' : 'X axis field'}
                        value={radar ? (p.labelField ?? p.xAxisField) : p.xAxisField}
                        onChange={(v) => update(radar ? { labelField: v, xAxisField: v } : { xAxisField: v })}
                        fieldPaths={fieldPaths}
                        hint="Each distinct value becomes one category."
                        error={!(radar ? (p.labelField ?? p.xAxisField) : p.xAxisField)?.trim() ? 'Choose the field that names each category.' : null}
                    />
                    <FieldInput
                        label="Value field"
                        value={p.yAxisField}
                        onChange={(v) => update({ yAxisField: v })}
                        fieldPaths={fieldPaths}
                        error={!p.yAxisField?.trim() && !hasSeries ? 'Choose a value field, or add series on the Series tab.' : null}
                    />
                    <FieldInput
                        label="Split into series by"
                        value={p.seriesField}
                        onChange={(v) => update({ seriesField: v })}
                        fieldPaths={fieldPaths}
                        hint="Optional. One series per distinct value of this field."
                    />
                </>
            )}

            {usesLabelValueFields(chartType) && (
                <>
                    <FieldInput
                        label="Label field"
                        value={p.labelField}
                        onChange={(v) => update({ labelField: v })}
                        fieldPaths={fieldPaths}
                        error={!p.labelField?.trim() ? 'Choose the field that names each slice.' : null}
                    />
                    <FieldInput
                        label="Value field"
                        value={p.valueField}
                        onChange={(v) => update({ valueField: v })}
                        fieldPaths={fieldPaths}
                        error={!p.valueField?.trim() && p.aggregation !== 'count' ? 'Choose the field holding each slice size.' : null}
                    />
                </>
            )}

            {points && (
                <>
                    <FieldInput
                        label="X field"
                        value={p.xAxisField}
                        onChange={(v) => update({ xAxisField: v })}
                        fieldPaths={fieldPaths}
                        error={!p.xAxisField?.trim() && !hasSeries ? 'Choose a numeric field for the X axis.' : null}
                    />
                    <FieldInput
                        label="Y field"
                        value={p.yAxisField}
                        onChange={(v) => update({ yAxisField: v })}
                        fieldPaths={fieldPaths}
                        error={!p.yAxisField?.trim() && !hasSeries ? 'Choose a numeric field for the Y axis.' : null}
                    />
                    {chartType === 'chart-bubble' && (
                        <FieldInput
                            label="Bubble size field"
                            value={p.radiusField}
                            onChange={(v) => update({ radiusField: v })}
                            fieldPaths={fieldPaths}
                            error={!p.radiusField?.trim() ? 'Choose the field that sizes each bubble.' : null}
                        />
                    )}
                    <FieldInput
                        label="Point label field"
                        value={p.labelField}
                        onChange={(v) => update({ labelField: v })}
                        fieldPaths={fieldPaths}
                        hint="Optional. Names each point in tooltips and data labels."
                    />
                    <FieldInput
                        label="Split into series by"
                        value={p.seriesField}
                        onChange={(v) => update({ seriesField: v })}
                        fieldPaths={fieldPaths}
                        hint="Optional. One series per distinct value of this field, each with its own color and trend line."
                    />
                </>
            )}

            {!points && (
                <CollapsibleSection title="Aggregate, sort and limit" defaultOpen>
                    <SelectField
                        label="Combine rows with"
                        options={aggregationOptions}
                        value={p.aggregation ?? 'sum'}
                        onChange={(v) => update({ aggregation: v as ChartAggregation })}
                        hint="Rows that share a category are combined this way."
                    />
                    <SelectField label="Sort categories" options={sortOptions} value={p.sortOrder ?? 'none'} onChange={(v) => update({ sortOrder: v === 'none' ? undefined : (v as ChartSortOrder) })} />
                    <NumberField label="Show only the first" value={p.limit} onChange={(v) => update({ limit: v && v > 0 ? v : undefined })} min={1} max={1000} step={1} placeholder="All categories" hint="Combine with a value sort to show a top N." />
                    {isSliceType(chartType) && (
                        <>
                            <SliderField
                                label="Merge slices smaller than"
                                value={p.groupThreshold}
                                defaultValue={0}
                                onChange={(v) => update({ groupThreshold: v > 0 ? v : undefined })}
                                min={0}
                                max={0.2}
                                step={0.01}
                                format={percent}
                                hint="Small slices are combined into one slice."
                            />
                            {(p.groupThreshold ?? 0) > 0 && <TextField label="Merged slice label" value={p.otherLabel ?? ''} onChange={(v) => update({ otherLabel: v || undefined })} placeholder="Other" />}
                        </>
                    )}
                </CollapsibleSection>
            )}
        </>
    );
};
