import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type PolarAreaChartColor = ToneColor | (string & {});
export type PolarAreaChartScale = 'linear' | 'sqrt';
export type PolarAreaChartGridStyle = 'solid' | 'dashed' | 'dotted';
export type PolarAreaChartLineStyle = 'solid' | 'dashed' | 'dotted';
export type PolarAreaChartSort = 'none' | 'ascending' | 'descending';
export type PolarAreaChartLabelContent = 'value' | 'percent' | 'label' | 'label-value';
export type PolarAreaChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';
export type PolarAreaChartLegendValue = 'none' | 'value' | 'percent';

export interface PolarAreaChartDatum {
    key?: string;
    label: string;
    value?: number | null;
    values?: Record<string, number | null | undefined>;
    color?: PolarAreaChartColor;
    description?: string;
}

export interface PolarAreaChartSeries {
    key: string;
    label: string;
    color?: PolarAreaChartColor;
}

export interface PolarAreaChartReferenceRing {
    value: number;
    label?: string;
    color?: PolarAreaChartColor;
    lineStyle?: PolarAreaChartLineStyle;
}

export interface PolarAreaChartWedgeInfo {
    key: string;
    categoryKey: string;
    datum: PolarAreaChartDatum;
    datumIndex: number;
    series: PolarAreaChartSeries | null;
    value: number;
    total: number;
    share: number;
}

export interface PolarAreaChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    data: PolarAreaChartDatum[];
    series?: PolarAreaChartSeries[];
    height?: number;
    startAngle?: number;
    endAngle?: number;
    innerRadius?: number;
    padAngle?: number;
    cornerRadius?: number;
    scale?: PolarAreaChartScale;
    max?: number;
    tickCount?: number;
    sort?: PolarAreaChartSort;
    fillOpacity?: number;
    showGrid?: boolean;
    gridStyle?: PolarAreaChartGridStyle;
    showSpokes?: boolean;
    showTickLabels?: boolean;
    tickFontSize?: number;
    showCategoryLabels?: boolean;
    categoryLabelFontSize?: number;
    categoryLabelMaxWidth?: number;
    valueLabels?: boolean;
    labelContent?: PolarAreaChartLabelContent;
    valueLabelFontSize?: number;
    referenceRings?: PolarAreaChartReferenceRing[];
    showLegend?: boolean;
    legendPosition?: PolarAreaChartLegendPosition;
    legendValue?: PolarAreaChartLegendValue;
    legendToggleable?: boolean;
    hiddenKeys?: string[];
    defaultHiddenKeys?: string[];
    onHiddenKeysChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    showTooltip?: boolean;
    tooltipFollowPointer?: boolean;
    gridColor?: PolarAreaChartColor;
    axisColor?: PolarAreaChartColor;
    valueLabelColor?: PolarAreaChartColor;
    locale?: string;
    formatValue?: (value: number, info?: PolarAreaChartWedgeInfo) => string;
    formatPercent?: (share: number, info?: PolarAreaChartWedgeInfo) => string;
    formatTick?: (value: number) => string;
    formatLabel?: (info: PolarAreaChartWedgeInfo) => string;
    renderTooltip?: (info: PolarAreaChartWedgeInfo) => React.ReactNode;
    onWedgeClick?: (info: PolarAreaChartWedgeInfo) => void;
    onHover?: (info: PolarAreaChartWedgeInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    ariaLabel?: string;
}
