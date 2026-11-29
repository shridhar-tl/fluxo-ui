import React from 'react';

import type { ChartFill, ChartLineCurve, ChartLineStyle, ChartMarkerShape, ChartMarkerVisibility, ChartRadarShape } from '../../../report-definition-types';
import { CollapsibleSection } from '../CollapsibleCard';
import {
    aspectRatioOptions,
    curveOptions,
    fillOptions,
    isBarType,
    isLineType,
    isPointType,
    isPolarType,
    isRadarType,
    isSliceType,
    lineStyleOptions,
    markerShapeOptions,
    markerVisibilityOptions,
    radarCurveOptions,
    radarShapeOptions,
    toOptionalNumber,
    type ChartTabProps,
} from './chart-panel-options';
import { ColorField, FieldRow, NumberField, SegmentedField, SelectField, SliderField, SwitchField } from './ChartPanelFields';

const percent = (value: number): string => `${Math.round(value * 100)}%`;
const pixels = (value: number): string => `${Math.round(value)}px`;
const degrees = (value: number): string => `${Math.round(value)}°`;

const BarStyle: React.FC<ChartTabProps> = ({ p, update }) => (
    <CollapsibleSection title="Bars" defaultOpen>
        <SliderField label="Corner radius" value={p.barRadius} defaultValue={3} onChange={(v) => update({ barRadius: v })} min={0} max={20} step={1} format={pixels} />
        <SliderField label="Space between categories" value={p.barGap} defaultValue={0.3} onChange={(v) => update({ barGap: v })} min={0} max={0.9} step={0.05} format={percent} />
        <SliderField label="Space between bars in a group" value={p.groupGap} defaultValue={0.1} onChange={(v) => update({ groupGap: v })} min={0} max={0.5} step={0.05} format={percent} />
        <NumberField label="Maximum bar thickness" value={p.maxBarSize} onChange={(v) => update({ maxBarSize: v && v > 0 ? v : undefined })} min={2} max={200} step={1} placeholder="No limit" />
        <SegmentedField label="Fill" items={fillOptions} value={p.barFill ?? 'solid'} onChange={(v) => update({ barFill: v as ChartFill })} />
        <SwitchField label="Show track behind bars" checked={p.showBarBackground ?? false} onChange={(v) => update({ showBarBackground: v })} />
        <FieldRow>
            <NumberField label="Border width" value={p.barBorderWidth} onChange={(v) => update({ barBorderWidth: v })} min={0} max={8} step={1} placeholder="0" />
            <ColorField label="Border color" value={p.barBorderColor} onChange={(v) => update({ barBorderColor: v })} />
        </FieldRow>
    </CollapsibleSection>
);

const MarkerStyle: React.FC<ChartTabProps & { allowHidden: boolean }> = ({ p, update, allowHidden }) => (
    <>
        {allowHidden && <SegmentedField label="Show markers" items={markerVisibilityOptions} value={p.markers ?? 'always'} onChange={(v) => update({ markers: v as ChartMarkerVisibility })} />}
        <FieldRow>
            <SelectField label="Marker shape" options={markerShapeOptions} value={p.markerShape ?? 'circle'} onChange={(v) => update({ markerShape: v as ChartMarkerShape })} />
            <NumberField label="Marker size" value={p.markerSize} onChange={(v) => update({ markerSize: v })} min={2} max={20} step={1} placeholder="Auto" />
        </FieldRow>
    </>
);

const LineStyle: React.FC<ChartTabProps> = (props) => {
    const { chartType, p, update } = props;
    const area = p.areaFill ?? chartType === 'chart-area';
    return (
        <CollapsibleSection title="Lines" defaultOpen>
            <SegmentedField label="Curve" items={curveOptions} value={p.curve ?? 'smooth'} onChange={(v) => update({ curve: v as ChartLineCurve })} />
            <SegmentedField label="Line style" items={lineStyleOptions} value={p.lineStyle ?? 'solid'} onChange={(v) => update({ lineStyle: v as ChartLineStyle })} />
            <SliderField label="Line width" value={p.lineWidth} defaultValue={2} onChange={(v) => update({ lineWidth: v })} min={1} max={8} step={0.5} format={pixels} />
            <MarkerStyle {...props} allowHidden />
            <SwitchField label="Fill area under lines" checked={area} onChange={(v) => update({ areaFill: v })} />
            {area && (
                <>
                    <SliderField label="Area opacity" value={p.areaOpacity} defaultValue={0.25} onChange={(v) => update({ areaOpacity: v })} min={0.05} max={1} step={0.05} format={percent} />
                    <SwitchField label="Fade area towards the axis" checked={p.areaGradient ?? true} onChange={(v) => update({ areaGradient: v })} />
                </>
            )}
            <SwitchField label="Connect across missing values" checked={p.connectNulls ?? false} onChange={(v) => update({ connectNulls: v })} />
        </CollapsibleSection>
    );
};

const SliceStyle: React.FC<ChartTabProps> = ({ chartType, p, update }) => (
    <CollapsibleSection title="Slices" defaultOpen>
        {chartType === 'chart-donut' && <SliderField label="Hole size" value={p.innerRadius} defaultValue={60} onChange={(v) => update({ innerRadius: v })} min={10} max={90} step={5} format={(v) => `${Math.round(v)}%`} />}
        <SliderField label="Start angle" value={p.startAngle} defaultValue={0} onChange={(v) => update({ startAngle: v })} min={0} max={360} step={15} format={degrees} />
        <SliderField label="Gap between slices" value={p.padAngle} defaultValue={chartType === 'chart-polar-area' ? 1 : 0} onChange={(v) => update({ padAngle: v })} min={0} max={10} step={0.5} format={degrees} />
        <SliderField label="Corner radius" value={p.cornerRadius} defaultValue={0} onChange={(v) => update({ cornerRadius: v })} min={0} max={16} step={1} format={pixels} />
        {chartType === 'chart-polar-area' && <SliderField label="Fill opacity" value={p.fillOpacity} defaultValue={0.85} onChange={(v) => update({ fillOpacity: v })} min={0.1} max={1} step={0.05} format={percent} />}
    </CollapsibleSection>
);

const RadarStyle: React.FC<ChartTabProps> = (props) => {
    const { p, update } = props;
    return (
        <CollapsibleSection title="Shape" defaultOpen>
            <SegmentedField label="Grid shape" items={radarShapeOptions} value={p.radarShape ?? 'polygon'} onChange={(v) => update({ radarShape: v as ChartRadarShape })} />
            <SegmentedField label="Outline" items={radarCurveOptions} value={p.curve === 'smooth' ? 'smooth' : 'linear'} onChange={(v) => update({ curve: v as ChartLineCurve })} />
            <SegmentedField label="Line style" items={lineStyleOptions} value={p.lineStyle ?? 'solid'} onChange={(v) => update({ lineStyle: v as ChartLineStyle })} />
            <SliderField label="Line width" value={p.lineWidth} defaultValue={2} onChange={(v) => update({ lineWidth: v })} min={1} max={6} step={0.5} format={pixels} />
            <SwitchField label="Fill shapes" checked={p.radarFill ?? true} onChange={(v) => update({ radarFill: v })} />
            {(p.radarFill ?? true) && <SliderField label="Fill opacity" value={p.fillOpacity} defaultValue={0.2} onChange={(v) => update({ fillOpacity: v })} min={0.05} max={1} step={0.05} format={percent} />}
            <MarkerStyle {...props} allowHidden />
            <SliderField label="Start angle" value={p.startAngle} defaultValue={0} onChange={(v) => update({ startAngle: v })} min={0} max={360} step={15} format={degrees} />
        </CollapsibleSection>
    );
};

const PointStyle: React.FC<ChartTabProps> = (props) => {
    const { chartType, p, update } = props;
    const bubble = chartType === 'chart-bubble';
    return (
        <CollapsibleSection title={bubble ? 'Bubbles' : 'Points'} defaultOpen>
            {bubble ? (
                <>
                    <SelectField label="Shape" options={markerShapeOptions} value={p.markerShape ?? 'circle'} onChange={(v) => update({ markerShape: v as ChartMarkerShape })} />
                    <FieldRow>
                        <NumberField label="Smallest bubble" value={p.bubbleMinSize} onChange={(v) => update({ bubbleMinSize: v })} min={2} max={60} step={1} placeholder="4" />
                        <NumberField label="Largest bubble" value={p.bubbleMaxSize} onChange={(v) => update({ bubbleMaxSize: v })} min={4} max={120} step={1} placeholder="28" />
                    </FieldRow>
                </>
            ) : (
                <MarkerStyle {...props} allowHidden={false} />
            )}
            <SliderField label="Fill opacity" value={p.fillOpacity} defaultValue={bubble ? 0.6 : 0.85} onChange={(v) => update({ fillOpacity: v })} min={0.1} max={1} step={0.05} format={percent} />
            <SwitchField label="Show trend line" checked={p.trendline ?? false} onChange={(v) => update({ trendline: v })} hint="Draws a least-squares line through each series." />
        </CollapsibleSection>
    );
};

export const ChartStyleTab: React.FC<ChartTabProps> = (props) => {
    const { chartType, p, update } = props;
    const ratioValue = p.aspectRatio !== undefined ? String(p.aspectRatio) : '';
    const knownRatio = aspectRatioOptions.some((o) => o.value === ratioValue);

    return (
        <>
            {isBarType(chartType) && <BarStyle {...props} />}
            {isLineType(chartType) && <LineStyle {...props} />}
            {(isSliceType(chartType) || isPolarType(chartType)) && <SliceStyle {...props} />}
            {isRadarType(chartType) && <RadarStyle {...props} />}
            {isPointType(chartType) && <PointStyle {...props} />}

            <CollapsibleSection title="Size and motion" defaultOpen>
                <SelectField
                    label="Proportions"
                    options={knownRatio ? aspectRatioOptions : [...aspectRatioOptions, { value: ratioValue, label: `Custom · ${ratioValue}:1` }]}
                    value={ratioValue}
                    onChange={(v) => update({ aspectRatio: toOptionalNumber(v) })}
                    hint="A ratio keeps the chart's shape as the report width changes."
                />
                {p.aspectRatio === undefined && <NumberField label="Height" value={p.height} onChange={(v) => update({ height: v })} min={120} max={2000} step={10} placeholder="300" />}
                <SwitchField label="Animate when shown" checked={p.animate ?? true} onChange={(v) => update({ animate: v })} hint="Animation is skipped for readers who prefer reduced motion." />
            </CollapsibleSection>
        </>
    );
};
