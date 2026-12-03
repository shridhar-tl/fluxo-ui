import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type BarChartOrientation = 'vertical' | 'horizontal';
export type BarChartMode = 'grouped' | 'stacked' | 'percent';
export type BarChartColor = ToneColor | (string & {});
export type BarChartTooltipMode = 'category' | 'bar' | 'none';
export type BarChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';
export type BarChartLegendAlign = 'start' | 'center' | 'end';
export type BarChartLabelRotation = 'auto' | 0 | 45 | 90;
export type BarChartSeriesType = 'bar' | 'line';
export type BarChartSeriesAxis = 'primary' | 'secondary';
export type BarChartLineCurve = 'linear' | 'smooth' | 'step';
export type BarChartMarkerShape = 'circle' | 'square' | 'diamond' | 'triangle' | 'none';
export type BarChartPattern = 'none' | 'stripes' | 'dots' | 'crosshatch';
export type BarChartValueLabelPosition = 'outside' | 'inside-end' | 'center' | 'inside-start';
export type BarChartStackLabels = 'total' | 'segments' | 'both';
export type BarChartBarFill = 'solid' | 'gradient';
export type BarChartColorBy = 'series' | 'category';
export type BarChartGridStyle = 'solid' | 'dashed' | 'dotted';
export type BarChartRadiusPosition = 'end' | 'both';
export type BarChartTooltipSort = 'none' | 'ascending' | 'descending';
export type BarChartImageShape = 'circle' | 'rounded' | 'square';

export interface BarChartCategoryImage {
    src?: string;
    alt?: string;
    name?: string;
    shape?: BarChartImageShape;
}

export interface BarChartSeries {
    key: string;
    label: string;
    color?: BarChartColor;
    stack?: string;
    type?: BarChartSeriesType;
    axis?: BarChartSeriesAxis;
    curve?: BarChartLineCurve;
    lineWidth?: number;
    dashed?: boolean;
    area?: boolean;
    marker?: BarChartMarkerShape;
    markerSize?: number;
    connectNulls?: boolean;
    pattern?: BarChartPattern;
    opacity?: number;
}

export interface BarChartDatum {
    key?: string;
    label: string;
    values: Record<string, number | null | undefined>;
    color?: BarChartColor;
    image?: string | BarChartCategoryImage;
}

export interface BarChartReferenceLine {
    value: number;
    label?: string;
    color?: BarChartColor;
    dashed?: boolean;
}

export interface BarChartReferenceBand {
    from: number;
    to: number;
    label?: string;
    color?: BarChartColor;
}

export interface BarChartCategoryReferenceLine {
    at: number;
    label?: string;
    color?: BarChartColor;
    dashed?: boolean;
}

export interface BarChartCategoryReferenceBand {
    from: number;
    to: number;
    label?: string;
    color?: BarChartColor;
}

export interface BarChartResolvedImage {
    src?: string;
    alt?: string;
    name: string;
    shape: BarChartImageShape;
}

export interface BarChartCategoryLabelContext {
    datum: BarChartDatum;
    index: number;
    label: string;
    image: BarChartResolvedImage | null;
    imageSize: number;
    width: number;
    height: number;
    orientation: BarChartOrientation;
    active: boolean;
    renderDefault: () => React.ReactNode;
}

export interface BarChartBarInfo {
    datum: BarChartDatum;
    datumIndex: number;
    series: BarChartSeries;
    value: number;
    share: number | null;
}

export interface BarChartCategoryInfo {
    datum: BarChartDatum;
    datumIndex: number;
    bars: BarChartBarInfo[];
    bar: BarChartBarInfo | null;
    total: number;
}

export interface BarChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    data: BarChartDatum[];
    series: BarChartSeries[];
    orientation?: BarChartOrientation;
    mode?: BarChartMode;
    height?: number | 'fill';
    barSize?: number;
    maxBarSize?: number;
    minBarLength?: number;
    barGap?: number;
    groupGap?: number;
    stackGap?: number;
    barRadius?: number;
    barRadiusPosition?: BarChartRadiusPosition;
    barBorderWidth?: number;
    barBorderColor?: BarChartColor;
    barFill?: BarChartBarFill;
    showBarBackground?: boolean;
    colorBy?: BarChartColorBy;
    negativeColor?: BarChartColor;
    reverseCategories?: boolean;
    categoryLabelWidth?: number;
    categoryLabelRotation?: BarChartLabelRotation;
    categoryLabelSize?: number;
    categoryImageSize?: number;
    categoryImageShape?: BarChartImageShape;
    showCategoryImageLabel?: boolean;
    renderCategoryLabel?: (context: BarChartCategoryLabelContext) => React.ReactNode;
    valueAxisLabel?: string;
    categoryAxisLabel?: string;
    secondaryAxisLabel?: string;
    min?: number;
    max?: number;
    secondaryMin?: number;
    secondaryMax?: number;
    tickCount?: number;
    integerTicks?: boolean;
    showGrid?: boolean;
    showCategoryGrid?: boolean;
    gridStyle?: BarChartGridStyle;
    showValueAxis?: boolean;
    showCategoryAxis?: boolean;
    showAxisLine?: boolean;
    axisFontSize?: number;
    valueLabelFontSize?: number;
    showBaseline?: boolean;
    showValues?: boolean;
    valueLabelPosition?: BarChartValueLabelPosition;
    stackLabels?: BarChartStackLabels;
    showLegend?: boolean;
    legendPosition?: BarChartLegendPosition;
    legendAlign?: BarChartLegendAlign;
    legendToggleable?: boolean;
    hiddenSeries?: string[];
    defaultHiddenSeries?: string[];
    onHiddenSeriesChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    referenceLines?: BarChartReferenceLine[];
    referenceBands?: BarChartReferenceBand[];
    categoryReferenceLines?: BarChartCategoryReferenceLine[];
    categoryReferenceBands?: BarChartCategoryReferenceBand[];
    tooltipMode?: BarChartTooltipMode;
    tooltipSort?: BarChartTooltipSort;
    tooltipShowTotal?: boolean;
    tooltipFollowPointer?: boolean;
    getBarColor?: (info: BarChartBarInfo) => BarChartColor | undefined;
    formatValue?: (value: number, info?: BarChartBarInfo) => string;
    formatLabel?: (value: number, info?: BarChartBarInfo) => string;
    formatTick?: (value: number) => string;
    formatSecondaryTick?: (value: number) => string;
    formatCategory?: (datum: BarChartDatum, index: number) => string;
    renderTooltip?: (info: BarChartCategoryInfo) => React.ReactNode;
    onBarClick?: (info: BarChartBarInfo) => void;
    onCategoryClick?: (info: BarChartCategoryInfo) => void;
    onHover?: (info: BarChartCategoryInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    gridColor?: BarChartColor;
    axisColor?: BarChartColor;
    valueLabelColor?: BarChartColor;
    locale?: string;
    ariaLabel?: string;
}
