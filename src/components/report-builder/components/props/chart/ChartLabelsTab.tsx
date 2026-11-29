import React from 'react';

import type {
    ChartBarLabelPosition,
    ChartLegendValue,
    ChartSliceLabelContent,
    ChartSliceLabelPosition,
    ChartTooltipMode,
    ChartValueFormat,
    LegendPosition,
    TitleAlign,
} from '../../../report-definition-types';
import { CollapsibleSection } from '../CollapsibleCard';
import { ExpressionField } from '../ExpressionField';
import {
    barLabelPositionOptions,
    isBarType,
    isLineType,
    isPointType,
    isPolarType,
    isRadarType,
    isSliceType,
    legendPositionOptions,
    legendValueOptions,
    sliceLabelContentOptions,
    sliceLabelPositionOptions,
    titleAlignOptions,
    tooltipModeOptions,
    valueFormatOptions,
    type ChartTabProps,
} from './chart-panel-options';
import { ColorField, FieldRow, NumberField, SegmentedField, SelectField, SwitchField, TextField } from './ChartPanelFields';

export const ChartLabelsTab: React.FC<ChartTabProps> = ({ chartType, p, update }) => {
    const showLegend = p.showLegend ?? true;
    const showLabels = p.showDataLabels ?? false;
    const tooltip = p.tooltipEnabled ?? true;
    const slices = isSliceType(chartType);
    const polar = isPolarType(chartType);
    const sharedTooltip = isBarType(chartType) || isLineType(chartType) || isRadarType(chartType);
    const defaultLegendPosition: LegendPosition = slices || polar ? 'bottom' : 'top';

    return (
        <>
            <CollapsibleSection title="Title" defaultOpen>
                <ExpressionField label="Title" value={p.title ?? ''} onChange={(v) => update({ title: v })} placeholder="Chart title" expectedReturnType="string" />
                <ExpressionField label="Subtitle" value={p.subtitle ?? ''} onChange={(v) => update({ subtitle: v || undefined })} placeholder="Optional subtitle" expectedReturnType="string" />
                <SegmentedField label="Alignment" items={titleAlignOptions} value={p.titleAlign ?? 'start'} onChange={(v) => update({ titleAlign: v as TitleAlign })} />
                <FieldRow>
                    <ColorField label="Title color" value={p.titleColor} onChange={(v) => update({ titleColor: v })} />
                    <NumberField label="Title size" value={p.titleFontSize} onChange={(v) => update({ titleFontSize: v })} min={10} max={40} step={1} placeholder="15" />
                </FieldRow>
            </CollapsibleSection>

            <CollapsibleSection title="Legend" defaultOpen>
                <SwitchField label="Show legend" checked={showLegend} onChange={(v) => update({ showLegend: v })} />
                {showLegend && (
                    <>
                        <SegmentedField label="Position" items={legendPositionOptions} value={p.legendPosition ?? defaultLegendPosition} onChange={(v) => update({ legendPosition: v as LegendPosition })} />
                        {(slices || polar) && <SegmentedField label="Show next to each entry" items={legendValueOptions} value={p.legendValue ?? 'none'} onChange={(v) => update({ legendValue: v as ChartLegendValue })} />}
                        <SwitchField label="Click entries to hide them" checked={p.legendToggleable ?? true} onChange={(v) => update({ legendToggleable: v })} hint="Readers can hide a series or slice to focus on the rest." />
                    </>
                )}
            </CollapsibleSection>

            <CollapsibleSection title="Data labels">
                <SwitchField label="Show values on the chart" checked={showLabels} onChange={(v) => update({ showDataLabels: v })} />
                {showLabels && (
                    <>
                        {isBarType(chartType) && <SelectField label="Position" options={barLabelPositionOptions} value={p.barLabelPosition ?? 'outside'} onChange={(v) => update({ barLabelPosition: v as ChartBarLabelPosition })} />}
                        {slices && <SegmentedField label="Position" items={sliceLabelPositionOptions} value={p.sliceLabelPosition ?? 'auto'} onChange={(v) => update({ sliceLabelPosition: v as ChartSliceLabelPosition })} />}
                        {(slices || polar) && (
                            <SelectField label="Content" options={sliceLabelContentOptions} value={p.sliceLabelContent ?? (slices ? 'percent' : 'value')} onChange={(v) => update({ sliceLabelContent: v as ChartSliceLabelContent })} />
                        )}
                        {isPointType(chartType) && !p.labelField && <span className="eui-rb-prop-hint">Pick a point label field on the Data tab to label points by name.</span>}
                        <ColorField label="Label color" value={p.dataLabelColor} onChange={(v) => update({ dataLabelColor: v })} />
                    </>
                )}
            </CollapsibleSection>

            {slices && chartType === 'chart-donut' && (
                <CollapsibleSection title="Center">
                    <SwitchField label="Show total in the center" checked={p.showCenterTotal ?? true} onChange={(v) => update({ showCenterTotal: v })} />
                    {(p.showCenterTotal ?? true) && <TextField label="Caption" value={p.centerLabel ?? ''} onChange={(v) => update({ centerLabel: v || undefined })} placeholder="Total" />}
                </CollapsibleSection>
            )}

            <CollapsibleSection title="Tooltip">
                <SwitchField label="Show tooltip on hover" checked={tooltip} onChange={(v) => update({ tooltipEnabled: v })} />
                {tooltip && sharedTooltip && (
                    <>
                        <SegmentedField label="Tooltip shows" items={tooltipModeOptions} value={p.tooltipMode ?? 'shared'} onChange={(v) => update({ tooltipMode: v as ChartTooltipMode })} />
                        {!isRadarType(chartType) && (p.tooltipMode ?? 'shared') === 'shared' && (
                            <SwitchField label="Include a total row" checked={p.tooltipShowTotal ?? false} onChange={(v) => update({ tooltipShowTotal: v })} />
                        )}
                    </>
                )}
            </CollapsibleSection>

            <CollapsibleSection title="Number format">
                <SelectField label="Values" options={valueFormatOptions} value={p.valueFormat ?? ''} onChange={(v) => update({ valueFormat: (v || undefined) as ChartValueFormat | undefined })} hint="Used by tooltips and data labels." />
                <FieldRow>
                    <NumberField label="Decimals" value={p.valueDecimals} onChange={(v) => update({ valueDecimals: v })} min={0} max={6} step={1} placeholder="Auto" />
                    {p.valueFormat === 'currency' && <TextField label="Symbol" value={p.currencySymbol ?? ''} onChange={(v) => update({ currencySymbol: v || undefined })} placeholder="$" />}
                </FieldRow>
                <TextField label="Locale" value={p.locale ?? ''} onChange={(v) => update({ locale: v.trim() || undefined })} placeholder="en-US" hint="Controls digit grouping and decimal marks, e.g. de-DE or en-IN." />
            </CollapsibleSection>
        </>
    );
};
