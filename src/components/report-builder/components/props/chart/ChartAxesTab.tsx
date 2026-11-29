import React from 'react';

import { TrashIcon } from '../../../../../assets/icons';
import { Button } from '../../../../Button';
import type {
    ChartAxisConfig,
    ChartComponentProps,
    ChartGridStyle,
    ChartLabelRotation,
    ChartLineStyle,
    ChartReferenceLine,
    ChartStackMode,
    ChartValueFormat,
} from '../../../report-definition-types';
import { CollapsibleSection } from '../CollapsibleCard';
import {
    gridStyleOptions,
    isBarType,
    isLineType,
    isPointType,
    isRadarType,
    labelRotationOptions,
    lineStackModeOptions,
    lineStyleOptions,
    stackModeOptions,
    valueFormatOptions,
    type ChartTabProps,
} from './chart-panel-options';
import { ColorField, FieldRow, NumberField, SegmentedField, SelectField, SwitchField, TextField } from './ChartPanelFields';

type AxisKey = 'xAxis' | 'yAxis' | 'secondaryAxis' | 'rAxis';

interface AxisEditorProps {
    title: string;
    axisKey: AxisKey;
    p: ChartComponentProps;
    update: ChartTabProps['update'];
    numeric: boolean;
    category?: boolean;
    allowLog?: boolean;
    showMin?: boolean;
    defaultGrid: boolean;
    defaultOpen?: boolean;
}

const AxisEditor: React.FC<AxisEditorProps> = ({ title, axisKey, p, update, numeric, category, allowLog, showMin = true, defaultGrid, defaultOpen }) => {
    const axis: ChartAxisConfig = p[axisKey] ?? {};
    const patch = (next: Partial<ChartAxisConfig>) => update({ [axisKey]: { ...axis, ...next } } as Partial<ChartComponentProps>);

    return (
        <CollapsibleSection title={title} defaultOpen={defaultOpen}>
            <FieldRow>
                <SwitchField label="Show axis" checked={axis.display ?? true} onChange={(v) => patch({ display: v })} />
                <SwitchField label="Grid lines" checked={axis.gridDisplay ?? defaultGrid} onChange={(v) => patch({ gridDisplay: v })} />
            </FieldRow>
            <TextField label="Axis title" value={axis.title ?? ''} onChange={(v) => patch({ title: v || undefined })} placeholder="No title" />
            {category && (
                <SegmentedField
                    label="Label angle"
                    items={labelRotationOptions}
                    value={String(axis.labelRotation ?? 'auto')}
                    onChange={(v) => patch({ labelRotation: (v === 'auto' ? 'auto' : Number(v)) as ChartLabelRotation })}
                />
            )}
            {numeric && (
                <>
                    <FieldRow>
                        {showMin && <NumberField label="Minimum" value={axis.min} onChange={(v) => patch({ min: v })} placeholder="Auto" />}
                        <NumberField label="Maximum" value={axis.max} onChange={(v) => patch({ max: v })} placeholder="Auto" />
                        <NumberField label="Ticks" value={axis.tickCount} onChange={(v) => patch({ tickCount: v })} min={2} max={20} step={1} placeholder="Auto" />
                    </FieldRow>
                    {showMin && <SwitchField label="Always include zero" checked={axis.beginAtZero ?? false} onChange={(v) => patch({ beginAtZero: v })} />}
                    {allowLog && <SwitchField label="Logarithmic scale" checked={axis.scale === 'log'} onChange={(v) => patch({ scale: v ? 'log' : undefined })} hint="For values spanning several orders of magnitude." />}
                    <SelectField label="Tick format" options={valueFormatOptions} value={axis.format ?? ''} onChange={(v) => patch({ format: (v || undefined) as ChartValueFormat | undefined })} />
                    {axis.format && (
                        <FieldRow>
                            <NumberField label="Decimals" value={axis.decimals} onChange={(v) => patch({ decimals: v })} min={0} max={6} step={1} placeholder="Auto" />
                            {axis.format === 'currency' && <TextField label="Symbol" value={axis.currencySymbol ?? ''} onChange={(v) => patch({ currencySymbol: v || undefined })} placeholder="$" />}
                        </FieldRow>
                    )}
                </>
            )}
        </CollapsibleSection>
    );
};

const ReferenceLinesEditor: React.FC<{ p: ChartComponentProps; update: ChartTabProps['update']; ring: boolean }> = ({ p, update, ring }) => {
    const lines = p.referenceLines ?? [];
    const patchLine = (id: string, next: Partial<ChartReferenceLine>) => update({ referenceLines: lines.map((l) => (l.id === id ? { ...l, ...next } : l)) });
    const addLine = () => update({ referenceLines: [...lines, { id: crypto.randomUUID(), value: 0, label: 'Target', lineStyle: 'dashed' }] });
    const removeLine = (id: string) => update({ referenceLines: lines.filter((l) => l.id !== id) });
    const noun = ring ? 'ring' : 'line';

    return (
        <CollapsibleSection title={ring ? 'Reference rings' : 'Reference lines'} count={lines.length}>
            <span className="eui-rb-prop-hint">Mark a target, threshold or average across the chart.</span>
            {lines.map((line, i) => (
                <div key={line.id} className="eui-rb-chart-ref-card">
                    <div className="eui-rb-chart-section-head">
                        <span className="eui-rb-chart-section-title">{`${ring ? 'Ring' : 'Line'} ${i + 1}`}</span>
                        <Button layout="plain" size="xs" variant="danger" onClick={() => removeLine(line.id)} ariaLabel={`Remove reference ${noun} ${i + 1}`} leftIcon={<TrashIcon aria-hidden="true" />} />
                    </div>
                    <FieldRow>
                        <NumberField label="Value" value={line.value} onChange={(v) => patchLine(line.id, { value: v ?? 0 })} />
                        <TextField label="Label" value={line.label ?? ''} onChange={(v) => patchLine(line.id, { label: v || undefined })} placeholder="Optional" />
                    </FieldRow>
                    <SegmentedField label="Style" items={lineStyleOptions} value={line.lineStyle ?? 'dashed'} onChange={(v) => patchLine(line.id, { lineStyle: v as ChartLineStyle })} />
                    <ColorField label="Color" value={line.color} onChange={(v) => patchLine(line.id, { color: v })} />
                </div>
            ))}
            <Button size="xs" layout="outlined" onClick={addLine} label={`Add reference ${noun}`} ariaLabel={`Add reference ${noun}`} />
        </CollapsibleSection>
    );
};

export const ChartAxesTab: React.FC<ChartTabProps> = ({ chartType, p, update }) => {
    const bar = isBarType(chartType);
    const line = isLineType(chartType);
    const points = isPointType(chartType);
    const radial = !bar && !line && !points;
    const horizontal = chartType === 'chart-horizontal-bar';
    const usesSecondary = (bar || line) && (p.series ?? []).some((s) => s.axis === 'secondary');

    return (
        <>
            {bar && (
                <SegmentedField
                    label="Multiple series"
                    items={stackModeOptions}
                    value={p.stackMode ?? (chartType === 'chart-stacked-bar' ? 'stacked' : 'none')}
                    onChange={(v) => update({ stackMode: v as ChartStackMode })}
                />
            )}
            {line && <SegmentedField label="Multiple series" items={lineStackModeOptions} value={p.stackMode ?? 'none'} onChange={(v) => update({ stackMode: v as ChartStackMode })} />}

            {bar && (
                <>
                    <AxisEditor title={horizontal ? 'Category axis (Y)' : 'Category axis (X)'} axisKey={horizontal ? 'yAxis' : 'xAxis'} p={p} update={update} numeric={false} category defaultGrid={false} defaultOpen />
                    <AxisEditor title={horizontal ? 'Value axis (X)' : 'Value axis (Y)'} axisKey={horizontal ? 'xAxis' : 'yAxis'} p={p} update={update} numeric showMin defaultGrid defaultOpen />
                </>
            )}
            {line && (
                <>
                    <AxisEditor title="X axis" axisKey="xAxis" p={p} update={update} numeric={false} category defaultGrid={false} defaultOpen />
                    <AxisEditor title="Y axis" axisKey="yAxis" p={p} update={update} numeric allowLog defaultGrid defaultOpen />
                </>
            )}
            {usesSecondary && <AxisEditor title="Secondary value axis" axisKey="secondaryAxis" p={p} update={update} numeric defaultGrid={false} defaultOpen />}
            {points && (
                <>
                    <AxisEditor title="X axis" axisKey="xAxis" p={p} update={update} numeric allowLog defaultGrid defaultOpen />
                    <AxisEditor title="Y axis" axisKey="yAxis" p={p} update={update} numeric allowLog defaultGrid defaultOpen />
                </>
            )}
            {radial && <AxisEditor title="Value scale" axisKey="rAxis" p={p} update={update} numeric showMin={isRadarType(chartType)} defaultGrid defaultOpen />}

            <CollapsibleSection title="Grid and axis colors">
                <SegmentedField label="Grid line style" items={gridStyleOptions} value={p.gridStyle ?? 'solid'} onChange={(v) => update({ gridStyle: v as ChartGridStyle })} />
                <FieldRow>
                    <ColorField label="Grid color" value={p.gridColor} onChange={(v) => update({ gridColor: v })} />
                    <ColorField label="Axis text color" value={p.axisColor} onChange={(v) => update({ axisColor: v })} />
                </FieldRow>
                {!radial && <NumberField label="Axis text size" value={p.axisFontSize} onChange={(v) => update({ axisFontSize: v })} min={8} max={20} step={1} placeholder="Auto" />}
            </CollapsibleSection>

            <ReferenceLinesEditor p={p} update={update} ring={radial} />
        </>
    );
};
