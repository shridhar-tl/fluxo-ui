import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type LineChartColor = ToneColor | (string & {});
export type LineChartX = number | string | Date;
export type LineChartXAxisType = 'auto' | 'category' | 'linear' | 'time';
export type LineChartResolvedXAxisType = Exclude<LineChartXAxisType, 'auto'>;
export type LineChartYScale = 'linear' | 'log';
export type LineChartMode = 'normal' | 'stacked' | 'percent';
export type LineChartCurve = 'linear' | 'smooth' | 'step' | 'step-before' | 'step-after';
export type LineChartLineStyle = 'solid' | 'dashed' | 'dotted';
export type LineChartMarkerShape = 'circle' | 'square' | 'diamond' | 'triangle' | 'cross' | 'none';
export type LineChartMarkerVisibility = 'auto' | 'always' | 'hover' | 'never';
export type LineChartTooltipMode = 'index' | 'nearest' | 'none';
export type LineChartTooltipSort = 'none' | 'ascending' | 'descending';
export type LineChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';
export type LineChartLegendAlign = 'start' | 'center' | 'end';
export type LineChartLabelRotation = 'auto' | 0 | 45 | 90;
export type LineChartGridStyle = 'solid' | 'dashed' | 'dotted';
export type LineChartValueLabels = 'none' | 'all' | 'last' | 'extremes';
export type LineChartAreaFill = 'solid' | 'gradient';
export type LineChartSeriesAxis = 'primary' | 'secondary';
export type LineChartCrosshair = 'none' | 'x' | 'xy';
export type LineChartImageShape = 'circle' | 'rounded' | 'square';

export interface LineChartXImage {
    src?: string;
    alt?: string;
    name?: string;
    shape?: LineChartImageShape;
}

export interface LineChartResolvedImage {
    src?: string;
    alt?: string;
    name: string;
    shape: LineChartImageShape;
}

export interface LineChartZone {
    until?: number;
    color?: LineChartColor;
    lineStyle?: LineChartLineStyle;
}

export interface LineChartSeries {
    key: string;
    label: string;
    color?: LineChartColor;
    axis?: LineChartSeriesAxis;
    stack?: string;
    curve?: LineChartCurve;
    lineWidth?: number;
    lineStyle?: LineChartLineStyle;
    area?: boolean;
    areaOpacity?: number;
    marker?: LineChartMarkerShape;
    markerSize?: number;
    connectNulls?: boolean;
    opacity?: number;
    zones?: LineChartZone[];
    valueLabels?: LineChartValueLabels;
}

export interface LineChartDatum {
    key?: string;
    x: LineChartX;
    label?: string;
    values: Record<string, number | null | undefined>;
    image?: string | LineChartXImage;
}

export interface LineChartReferenceLine {
    value: number;
    label?: string;
    color?: LineChartColor;
    lineStyle?: LineChartLineStyle;
    axis?: LineChartSeriesAxis;
}

export interface LineChartReferenceBand {
    from: number;
    to: number;
    label?: string;
    color?: LineChartColor;
    axis?: LineChartSeriesAxis;
}

export interface LineChartXReferenceLine {
    x: LineChartX;
    label?: string;
    color?: LineChartColor;
    lineStyle?: LineChartLineStyle;
}

export interface LineChartXReferenceBand {
    from: LineChartX;
    to: LineChartX;
    label?: string;
    color?: LineChartColor;
}

export interface LineChartXRange {
    from: number;
    to: number;
}

export interface LineChartPointInfo {
    datum: LineChartDatum;
    datumIndex: number;
    series: LineChartSeries;
    value: number;
    share: number | null;
}

export interface LineChartIndexInfo {
    datum: LineChartDatum;
    datumIndex: number;
    points: LineChartPointInfo[];
    point: LineChartPointInfo | null;
    total: number;
}

export interface LineChartXLabelContext {
    value: number;
    label: string;
    datum: LineChartDatum | null;
    datumIndex: number | null;
    image: LineChartResolvedImage | null;
    imageSize: number;
    width: number;
    height: number;
    major: boolean;
    active: boolean;
    renderDefault: () => React.ReactNode;
}

export interface LineChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    data: LineChartDatum[];
    series: LineChartSeries[];
    mode?: LineChartMode;
    height?: number | 'fill';
    xAxisType?: LineChartXAxisType;
    yScale?: LineChartYScale;
    curve?: LineChartCurve;
    lineWidth?: number;
    lineStyle?: LineChartLineStyle;
    area?: boolean;
    areaFill?: LineChartAreaFill;
    areaOpacity?: number;
    areaBaseline?: number;
    connectNulls?: boolean;
    markers?: LineChartMarkerVisibility;
    markerShape?: LineChartMarkerShape;
    markerSize?: number;
    min?: number;
    max?: number;
    secondaryMin?: number;
    secondaryMax?: number;
    includeZero?: boolean;
    xMin?: LineChartX;
    xMax?: LineChartX;
    tickCount?: number;
    integerTicks?: boolean;
    xTickCount?: number;
    showGrid?: boolean;
    showXGrid?: boolean;
    gridStyle?: LineChartGridStyle;
    showYAxis?: boolean;
    showXAxis?: boolean;
    showAxisLine?: boolean;
    showZeroLine?: boolean;
    axisFontSize?: number;
    valueLabelFontSize?: number;
    xLabelRotation?: LineChartLabelRotation;
    xLabelSize?: number;
    xImageSize?: number;
    xImageShape?: LineChartImageShape;
    showXImageLabel?: boolean;
    renderXLabel?: (context: LineChartXLabelContext) => React.ReactNode;
    yAxisLabel?: string;
    xAxisLabel?: string;
    secondaryAxisLabel?: string;
    valueLabels?: LineChartValueLabels;
    endLabels?: boolean;
    showLegend?: boolean;
    legendPosition?: LineChartLegendPosition;
    legendAlign?: LineChartLegendAlign;
    legendToggleable?: boolean;
    hiddenSeries?: string[];
    defaultHiddenSeries?: string[];
    onHiddenSeriesChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    referenceLines?: LineChartReferenceLine[];
    referenceBands?: LineChartReferenceBand[];
    xReferenceLines?: LineChartXReferenceLine[];
    xReferenceBands?: LineChartXReferenceBand[];
    tooltipMode?: LineChartTooltipMode;
    tooltipSort?: LineChartTooltipSort;
    tooltipShowTotal?: boolean;
    tooltipFollowPointer?: boolean;
    crosshair?: LineChartCrosshair;
    zoomable?: boolean;
    xRange?: LineChartXRange | null;
    defaultXRange?: LineChartXRange | null;
    onXRangeChange?: (range: LineChartXRange | null) => void;
    showNavigator?: boolean;
    navigatorHeight?: number;
    downsample?: boolean | number;
    timeZone?: string;
    gridColor?: LineChartColor;
    axisColor?: LineChartColor;
    valueLabelColor?: LineChartColor;
    locale?: string;
    getPointColor?: (info: LineChartPointInfo) => LineChartColor | undefined;
    formatValue?: (value: number, info?: LineChartPointInfo) => string;
    formatLabel?: (value: number, info?: LineChartPointInfo) => string;
    formatTick?: (value: number) => string;
    formatSecondaryTick?: (value: number) => string;
    formatX?: (datum: LineChartDatum, index: number) => string;
    formatXTick?: (value: number) => string;
    renderTooltip?: (info: LineChartIndexInfo) => React.ReactNode;
    onPointClick?: (info: LineChartPointInfo) => void;
    onIndexClick?: (info: LineChartIndexInfo) => void;
    onHover?: (info: LineChartIndexInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    accessibleTableLimit?: number;
    ariaLabel?: string;
}
