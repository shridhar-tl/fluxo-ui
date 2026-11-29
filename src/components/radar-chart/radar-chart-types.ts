import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type RadarChartColor = ToneColor | (string & {});
export type RadarChartGridShape = 'polygon' | 'circle';
export type RadarChartCurve = 'linear' | 'smooth';
export type RadarChartLineStyle = 'solid' | 'dashed' | 'dotted';
export type RadarChartGridStyle = 'solid' | 'dashed' | 'dotted';
export type RadarChartMarkerShape = 'circle' | 'square' | 'diamond' | 'triangle' | 'cross' | 'none';
export type RadarChartMarkerVisibility = 'always' | 'hover' | 'never';
export type RadarChartScaleMode = 'shared' | 'per-axis';
export type RadarChartMissingValues = 'skip' | 'zero';
export type RadarChartTooltipMode = 'axis' | 'point' | 'none';
export type RadarChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';

export interface RadarChartSeries {
    key: string;
    label: string;
    color?: RadarChartColor;
    fill?: boolean;
    fillOpacity?: number;
    lineWidth?: number;
    lineStyle?: RadarChartLineStyle;
    curve?: RadarChartCurve;
    marker?: RadarChartMarkerShape;
    markerSize?: number;
    valueLabels?: boolean;
}

export interface RadarChartDatum {
    key?: string;
    label: string;
    values: Record<string, number | null | undefined>;
    min?: number;
    max?: number;
    description?: string;
}

export interface RadarChartReferenceRing {
    value: number;
    label?: string;
    color?: RadarChartColor;
    lineStyle?: RadarChartLineStyle;
}

export interface RadarChartPointInfo {
    datum: RadarChartDatum;
    datumIndex: number;
    series: RadarChartSeries;
    value: number;
    ratio: number;
}

export interface RadarChartAxisInfo {
    datum: RadarChartDatum;
    datumIndex: number;
    points: RadarChartPointInfo[];
    point: RadarChartPointInfo | null;
}

export interface RadarChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    data: RadarChartDatum[];
    series: RadarChartSeries[];
    height?: number;
    shape?: RadarChartGridShape;
    curve?: RadarChartCurve;
    startAngle?: number;
    scaleMode?: RadarChartScaleMode;
    min?: number;
    max?: number;
    tickCount?: number;
    missingValues?: RadarChartMissingValues;
    showGrid?: boolean;
    gridStyle?: RadarChartGridStyle;
    showSpokes?: boolean;
    showTickLabels?: boolean;
    showAxisLabels?: boolean;
    axisLabelFontSize?: number;
    axisLabelMaxWidth?: number;
    tickFontSize?: number;
    fill?: boolean;
    fillOpacity?: number;
    lineWidth?: number;
    lineStyle?: RadarChartLineStyle;
    markers?: RadarChartMarkerVisibility;
    markerShape?: RadarChartMarkerShape;
    markerSize?: number;
    valueLabels?: boolean;
    valueLabelFontSize?: number;
    referenceRings?: RadarChartReferenceRing[];
    showLegend?: boolean;
    legendPosition?: RadarChartLegendPosition;
    legendToggleable?: boolean;
    hiddenSeries?: string[];
    defaultHiddenSeries?: string[];
    onHiddenSeriesChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    tooltipMode?: RadarChartTooltipMode;
    tooltipFollowPointer?: boolean;
    gridColor?: RadarChartColor;
    axisColor?: RadarChartColor;
    valueLabelColor?: RadarChartColor;
    locale?: string;
    formatValue?: (value: number, info?: RadarChartPointInfo) => string;
    formatLabel?: (value: number, info: RadarChartPointInfo) => string;
    formatTick?: (value: number) => string;
    formatAxisLabel?: (datum: RadarChartDatum, index: number) => string;
    renderTooltip?: (info: RadarChartAxisInfo) => React.ReactNode;
    onPointClick?: (info: RadarChartPointInfo) => void;
    onAxisClick?: (info: RadarChartAxisInfo) => void;
    onHover?: (info: RadarChartAxisInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    ariaLabel?: string;
}
