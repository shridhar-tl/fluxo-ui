import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type ScatterChartColor = ToneColor | (string & {});
export type ScatterChartScale = 'linear' | 'log';
export type ScatterChartMarkerShape = 'circle' | 'square' | 'diamond' | 'triangle' | 'cross';
export type ScatterChartLineStyle = 'solid' | 'dashed' | 'dotted';
export type ScatterChartGridStyle = 'solid' | 'dashed' | 'dotted';
export type ScatterChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';
export type ScatterChartLabelContent = 'label' | 'x' | 'y' | 'xy' | 'size';
export type ScatterChartSizeScale = 'area' | 'radius';
export type ScatterChartTrendline = 'none' | 'linear';

export interface ScatterChartPoint {
    key?: string;
    x: number | null;
    y: number | null;
    size?: number | null;
    label?: string;
    color?: ScatterChartColor;
    description?: string;
}

export interface ScatterChartSeries {
    key: string;
    label: string;
    data: ScatterChartPoint[];
    color?: ScatterChartColor;
    marker?: ScatterChartMarkerShape;
    markerSize?: number;
    fillOpacity?: number;
    showLine?: boolean;
    lineStyle?: ScatterChartLineStyle;
    trendline?: ScatterChartTrendline;
    valueLabels?: boolean;
}

export interface ScatterChartReferenceLine {
    value: number;
    label?: string;
    color?: ScatterChartColor;
    lineStyle?: ScatterChartLineStyle;
}

export interface ScatterChartReferenceBand {
    from: number;
    to: number;
    label?: string;
    color?: ScatterChartColor;
}

export interface ScatterChartViewport {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
}

export interface ScatterChartPointInfo {
    point: ScatterChartPoint;
    pointIndex: number;
    series: ScatterChartSeries;
    seriesIndex: number;
    x: number;
    y: number;
    size: number | null;
}

export interface ScatterChartTrendInfo {
    series: ScatterChartSeries;
    slope: number;
    intercept: number;
    r2: number;
}

export interface ScatterChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    series: ScatterChartSeries[];
    height?: number;
    xScale?: ScatterChartScale;
    yScale?: ScatterChartScale;
    xMin?: number;
    xMax?: number;
    yMin?: number;
    yMax?: number;
    xIncludeZero?: boolean;
    yIncludeZero?: boolean;
    xTickCount?: number;
    yTickCount?: number;
    showGrid?: boolean;
    showXGrid?: boolean;
    gridStyle?: ScatterChartGridStyle;
    showXAxis?: boolean;
    showYAxis?: boolean;
    showAxisLine?: boolean;
    showZeroLines?: boolean;
    axisFontSize?: number;
    xAxisLabel?: string;
    yAxisLabel?: string;
    marker?: ScatterChartMarkerShape;
    markerSize?: number;
    fillOpacity?: number;
    sizeRange?: [number, number];
    sizeScale?: ScatterChartSizeScale;
    sizeMin?: number;
    sizeMax?: number;
    sizeLabel?: string;
    showSizeLegend?: boolean;
    showLine?: boolean;
    lineStyle?: ScatterChartLineStyle;
    trendline?: ScatterChartTrendline;
    valueLabels?: boolean;
    labelContent?: ScatterChartLabelContent;
    valueLabelFontSize?: number;
    referenceLines?: ScatterChartReferenceLine[];
    referenceBands?: ScatterChartReferenceBand[];
    xReferenceLines?: ScatterChartReferenceLine[];
    xReferenceBands?: ScatterChartReferenceBand[];
    showLegend?: boolean;
    legendPosition?: ScatterChartLegendPosition;
    legendToggleable?: boolean;
    hiddenSeries?: string[];
    defaultHiddenSeries?: string[];
    onHiddenSeriesChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    showTooltip?: boolean;
    tooltipFollowPointer?: boolean;
    crosshair?: boolean;
    zoomable?: boolean;
    viewport?: ScatterChartViewport | null;
    defaultViewport?: ScatterChartViewport | null;
    onViewportChange?: (viewport: ScatterChartViewport | null) => void;
    gridColor?: ScatterChartColor;
    axisColor?: ScatterChartColor;
    valueLabelColor?: ScatterChartColor;
    locale?: string;
    formatX?: (value: number, info?: ScatterChartPointInfo) => string;
    formatY?: (value: number, info?: ScatterChartPointInfo) => string;
    formatSize?: (value: number, info?: ScatterChartPointInfo) => string;
    formatXTick?: (value: number) => string;
    formatYTick?: (value: number) => string;
    formatLabel?: (info: ScatterChartPointInfo) => string;
    renderTooltip?: (info: ScatterChartPointInfo) => React.ReactNode;
    onPointClick?: (info: ScatterChartPointInfo) => void;
    onHover?: (info: ScatterChartPointInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    accessibleTableLimit?: number;
    ariaLabel?: string;
}
