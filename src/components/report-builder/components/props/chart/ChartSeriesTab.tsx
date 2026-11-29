import React, { useState } from 'react';

import classNames from 'classnames';

import { ArrowDownIcon, ArrowUpIcon, TimesIcon, TrashIcon } from '../../../../../assets/icons';
import { Button } from '../../../../Button';
import { ColorPicker } from '../../../../color-picker';
import { useDatasourceFieldPaths } from '../../../builder-hooks';
import type { ChartLineCurve, ChartLineStyle, ChartMarkerShape, ChartSeriesAxis, ChartSeriesConfig, ChartSeriesKind } from '../../../report-definition-types';
import { CollapsibleCard } from '../CollapsibleCard';
import { isHexColor } from '../color-value';
import { FieldPathInput } from '../FieldPathInput';
import {
    curveOptions,
    defaultSeriesColors,
    isBarType,
    isLineType,
    isPointType,
    isRadarType,
    lineStyleOptions,
    palettePresets,
    seriesAxisOptions,
    seriesKindOptions,
    seriesMarkerOptions,
    usesLabelValueFields,
    type ChartTabProps,
} from './chart-panel-options';
import { ColorField, FieldShell, SegmentedField, SelectField, SwitchField, TextField } from './ChartPanelFields';

const SeriesFieldInput: React.FC<{ label: string; value: string; onChange: (v: string) => void; fieldPaths: string[] }> = ({ label, value, onChange, fieldPaths }) => (
    <FieldShell label={label}>
        <FieldPathInput value={value} onChange={onChange} fieldPaths={fieldPaths} ariaLabel={label} placeholder="Choose a field" />
    </FieldShell>
);

function samePalette(a: string[] | undefined, b: string[]): boolean {
    return !!a && a.length === b.length && a.every((c, i) => c.toLowerCase() === b[i].toLowerCase());
}

export const ChartSeriesTab: React.FC<ChartTabProps> = ({ chartType, p, update }) => {
    const fieldPaths = useDatasourceFieldPaths(p.datasourceId || undefined);
    const [openId, setOpenId] = useState<string | null>(null);
    const series = p.series ?? [];
    const colors = p.colors ?? [];
    const supportsSeries = !usesLabelValueFields(chartType);
    const bar = isBarType(chartType);
    const line = isLineType(chartType);
    const points = isPointType(chartType);
    const lineLike = line || bar;

    const addSeries = () => {
        const next: ChartSeriesConfig = {
            id: crypto.randomUUID(),
            label: `Series ${series.length + 1}`,
            valueField: '',
            color: defaultSeriesColors[series.length % defaultSeriesColors.length],
        };
        update({ series: [...series, next] });
        setOpenId(next.id);
    };

    const patchSeries = (id: string, patch: Partial<ChartSeriesConfig>) => update({ series: series.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
    const removeSeries = (id: string) => update({ series: series.filter((s) => s.id !== id) });
    const moveSeries = (index: number, delta: number) => {
        const target = index + delta;
        if (target < 0 || target >= series.length) return;
        const next = [...series];
        [next[index], next[target]] = [next[target], next[index]];
        update({ series: next });
    };

    const setColor = (index: number, value: string) => update({ colors: colors.map((c, i) => (i === index ? value : c)) });
    const removeColor = (index: number) => update({ colors: colors.filter((_, i) => i !== index) });
    const addColor = () => update({ colors: [...colors, defaultSeriesColors[colors.length % defaultSeriesColors.length]] });

    return (
        <>
            {supportsSeries && (
                <div className="eui-rb-chart-series">
                    <div className="eui-rb-chart-section-head">
                        <span className="eui-rb-chart-section-title">Series</span>
                        <Button size="xs" layout="outlined" onClick={addSeries} label="Add series" ariaLabel="Add series" />
                    </div>
                    {series.length === 0 && (
                        <span className="eui-rb-prop-hint">
                            {p.seriesField ? 'Series are created from the split field on the Data tab.' : 'One series is drawn from the value field. Add series to plot several value fields side by side.'}
                        </span>
                    )}
                    {series.map((s, i) => (
                        <CollapsibleCard
                            key={s.id}
                            id={`chart-series-${s.id}`}
                            open={openId === s.id}
                            onToggle={() => setOpenId((cur) => (cur === s.id ? null : s.id))}
                            title={
                                <span className="eui-rb-chart-series-title">
                                    <span className="eui-rb-chart-swatch" style={{ background: s.color || 'var(--eui-primary)' }} aria-hidden="true" />
                                    {s.label || `Series ${i + 1}`}
                                </span>
                            }
                            subtitle={s.valueField || s.yField || 'No field yet'}
                            actions={
                                <>
                                    <Button layout="plain" size="xs" onClick={() => moveSeries(i, -1)} disabled={i === 0} ariaLabel={`Move ${s.label || 'series'} up`} leftIcon={<ArrowUpIcon aria-hidden="true" />} />
                                    <Button layout="plain" size="xs" onClick={() => moveSeries(i, 1)} disabled={i === series.length - 1} ariaLabel={`Move ${s.label || 'series'} down`} leftIcon={<ArrowDownIcon aria-hidden="true" />} />
                                    <Button layout="plain" size="xs" variant="danger" onClick={() => removeSeries(s.id)} ariaLabel={`Remove ${s.label || 'series'}`} leftIcon={<TrashIcon aria-hidden="true" />} />
                                </>
                            }
                        >
                            <TextField label="Name" value={s.label ?? ''} onChange={(v) => patchSeries(s.id, { label: v })} placeholder="Shown in the legend" />
                            {points ? (
                                <>
                                    <SeriesFieldInput label="X field" value={s.xField ?? ''} onChange={(v) => patchSeries(s.id, { xField: v || undefined })} fieldPaths={fieldPaths} />
                                    <SeriesFieldInput label="Y field" value={s.yField ?? s.valueField} onChange={(v) => patchSeries(s.id, { yField: v || undefined, valueField: v })} fieldPaths={fieldPaths} />
                                    {chartType === 'chart-bubble' && (
                                        <SeriesFieldInput label="Bubble size field" value={s.radiusField ?? ''} onChange={(v) => patchSeries(s.id, { radiusField: v || undefined })} fieldPaths={fieldPaths} />
                                    )}
                                </>
                            ) : (
                                <SeriesFieldInput label="Value field" value={s.valueField} onChange={(v) => patchSeries(s.id, { valueField: v })} fieldPaths={fieldPaths} />
                            )}
                            <ColorField label="Color" value={s.color} onChange={(v) => patchSeries(s.id, { color: v })} placeholder="Palette color" />
                            {bar && <SegmentedField label="Draw as" items={seriesKindOptions} value={s.kind ?? 'bar'} onChange={(v) => patchSeries(s.id, { kind: v as ChartSeriesKind })} />}
                            {lineLike && (
                                <SegmentedField
                                    label="Value axis"
                                    items={seriesAxisOptions}
                                    value={s.axis ?? 'primary'}
                                    onChange={(v) => patchSeries(s.id, { axis: v as ChartSeriesAxis })}
                                    hint="Use the secondary axis for values on a different scale."
                                />
                            )}
                            {(line || (bar && s.kind === 'line') || isRadarType(chartType)) && (
                                <>
                                    <SegmentedField label="Curve" items={curveOptions} value={s.curve ?? p.curve ?? 'smooth'} onChange={(v) => patchSeries(s.id, { curve: v as ChartLineCurve })} />
                                    <SegmentedField label="Line style" items={lineStyleOptions} value={s.lineStyle ?? p.lineStyle ?? 'solid'} onChange={(v) => patchSeries(s.id, { lineStyle: v as ChartLineStyle })} />
                                </>
                            )}
                            {!bar || s.kind === 'line' ? (
                                <SelectField label="Marker" options={seriesMarkerOptions} value={s.marker ?? ''} onChange={(v) => patchSeries(s.id, { marker: (v || undefined) as ChartMarkerShape | undefined })} />
                            ) : null}
                            {(line || (bar && s.kind === 'line')) && <SwitchField label="Fill area under line" checked={s.area ?? false} onChange={(v) => patchSeries(s.id, { area: v || undefined })} />}
                        </CollapsibleCard>
                    ))}
                </div>
            )}

            <div className="eui-rb-chart-section-head">
                <span className="eui-rb-chart-section-title">Palette</span>
            </div>
            <div className="eui-rb-chart-palettes" role="group" aria-label="Palette presets">
                <button type="button" className={classNames('eui-rb-chart-palette', { active: colors.length === 0 })} onClick={() => update({ colors: [] })} aria-pressed={colors.length === 0}>
                    <span className="eui-rb-chart-palette-swatches eui-rb-chart-palette-theme" aria-hidden="true" />
                    <span>Theme</span>
                </button>
                {palettePresets.map((preset) => {
                    const active = samePalette(p.colors, preset.colors);
                    return (
                        <button key={preset.id} type="button" className={classNames('eui-rb-chart-palette', { active })} onClick={() => update({ colors: preset.colors })} aria-pressed={active}>
                            <span className="eui-rb-chart-palette-swatches" aria-hidden="true">
                                {preset.colors.slice(0, 5).map((c) => (
                                    <span key={c} style={{ background: c }} />
                                ))}
                            </span>
                            <span>{preset.label}</span>
                        </button>
                    );
                })}
            </div>
            <span className="eui-rb-prop-hint">Theme colors follow light and dark mode automatically.</span>
            <div className="eui-rb-chart-color-list">
                {colors.map((color, idx) => (
                    <div key={idx} className="eui-rb-chart-color-item">
                        <ColorPicker variant="input" editable size="sm" showAlpha={false} value={isHexColor(color) ? color : '#000000'} onChange={(next) => setColor(idx, next)} ariaLabel={`Palette color ${idx + 1}`} />
                        <Button layout="plain" size="xs" onClick={() => removeColor(idx)} ariaLabel={`Remove palette color ${idx + 1}`} leftIcon={<TimesIcon aria-hidden="true" />} />
                    </div>
                ))}
                <Button size="xs" layout="outlined" onClick={addColor} label="Add color" ariaLabel="Add palette color" />
            </div>

            {supportsSeries && series.length === 0 && !p.seriesField && (
                <ColorField label="Series color" value={p.color} onChange={(v) => update({ color: v })} placeholder="First palette color" />
            )}
            {bar && <SwitchField label="Color each category differently" checked={p.colorByCategory ?? false} onChange={(v) => update({ colorByCategory: v || undefined })} hint="Useful for single-series bar charts." />}
        </>
    );
};
