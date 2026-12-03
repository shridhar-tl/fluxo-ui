import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type DonutChartColor = ToneColor | (string & {});
export type DonutChartSort = 'none' | 'ascending' | 'descending';
export type DonutChartLabelPosition = 'none' | 'inside' | 'outside' | 'auto';
export type DonutChartLabelContent = 'value' | 'percent' | 'label' | 'label-value' | 'label-percent';
export type DonutChartLegendPosition = 'top' | 'bottom' | 'left' | 'right';
export type DonutChartLegendValue = 'none' | 'value' | 'percent' | 'value-percent';
export type DonutChartSelectionMode = 'none' | 'single' | 'multiple';
export type DonutChartFill = 'solid' | 'gradient';
export type DonutChartCenterContent = 'total' | 'active' | 'none';

export interface DonutChartDatum {
    key?: string;
    label: string;
    value: number | null | undefined;
    color?: DonutChartColor;
    description?: string;
    children?: DonutChartDatum[];
}

export interface DonutChartSliceInfo {
    key: string;
    datum: DonutChartDatum;
    path: number[];
    ring: number;
    value: number;
    share: number;
    parentShare: number | null;
    parent: DonutChartDatum | null;
    grouped: DonutChartDatum[] | null;
}

export interface DonutChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onClick'> {
    data: DonutChartDatum[];
    height?: number;
    innerRadius?: number;
    startAngle?: number;
    endAngle?: number;
    padAngle?: number;
    cornerRadius?: number;
    childRingWidth?: number;
    ringGap?: number;
    sort?: DonutChartSort;
    groupThreshold?: number;
    otherLabel?: string;
    otherColor?: DonutChartColor;
    fill?: DonutChartFill;
    labelPosition?: DonutChartLabelPosition;
    labelContent?: DonutChartLabelContent;
    minLabelAngle?: number;
    labelFontSize?: number;
    centerContent?: DonutChartCenterContent;
    centerLabel?: React.ReactNode;
    centerValue?: React.ReactNode;
    renderCenter?: (active: DonutChartSliceInfo | null, total: number) => React.ReactNode;
    showLegend?: boolean;
    legendPosition?: DonutChartLegendPosition;
    legendValue?: DonutChartLegendValue;
    legendToggleable?: boolean;
    hiddenSlices?: string[];
    defaultHiddenSlices?: string[];
    onHiddenSlicesChange?: (hidden: string[]) => void;
    highlightOnLegendHover?: boolean;
    dimOnHover?: boolean;
    hoverOffset?: number;
    selectionMode?: DonutChartSelectionMode;
    selectedKeys?: string[];
    defaultSelectedKeys?: string[];
    onSelectionChange?: (keys: string[]) => void;
    explodeOffset?: number;
    showTooltip?: boolean;
    tooltipFollowPointer?: boolean;
    labelColor?: DonutChartColor;
    locale?: string;
    formatValue?: (value: number, info?: DonutChartSliceInfo) => string;
    formatPercent?: (share: number, info?: DonutChartSliceInfo) => string;
    formatLabel?: (info: DonutChartSliceInfo) => string;
    renderTooltip?: (info: DonutChartSliceInfo) => React.ReactNode;
    onSliceClick?: (info: DonutChartSliceInfo) => void;
    onHover?: (info: DonutChartSliceInfo | null) => void;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    animate?: boolean;
    animationDuration?: number;
    initialWidth?: number;
    ariaLabel?: string;
}
