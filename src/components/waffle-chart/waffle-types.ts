import type React from 'react';

import type { ToneColor } from '../../utils/color-tone';

export type WaffleShape = 'square' | 'rounded' | 'circle' | 'diamond' | 'icon';
export type WaffleVariant = 'solid' | 'soft' | 'outline';
export type WaffleFillDirection = 'row' | 'column';
export type WaffleStartCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type WafflePattern = 'linear' | 'snake';
export type WaffleLegendPosition = 'top' | 'bottom' | 'left' | 'right' | 'none';
export type WaffleLegendValue = 'percent' | 'value' | 'cells' | 'value-percent' | 'none';
export type WaffleAnimation = 'none' | 'fade' | 'cascade' | 'scale';
export type WaffleColor = ToneColor | (string & {});
export type WaffleIcon = React.ComponentType<React.SVGProps<SVGSVGElement>>;

export interface WaffleSegment {
    id?: string;
    label: string;
    value: number;
    color?: WaffleColor;
    icon?: WaffleIcon;
}

export interface WaffleSegmentInfo {
    id: string;
    index: number;
    label: string;
    value: number;
    percent: number;
    cells: number;
    color: string;
    isEmpty: boolean;
    hidden: boolean;
}

export interface WaffleCellRenderProps {
    x: number;
    y: number;
    size: number;
    index: number;
    row: number;
    column: number;
    fill: number;
    isTrack: boolean;
    segment: WaffleSegmentInfo;
}

export interface WaffleChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'title'> {
    data?: WaffleSegment[];
    value?: number;
    max?: number;
    label?: string;
    color?: WaffleColor;
    total?: number;
    rows?: number;
    columns?: number;
    unitValue?: number;
    unitLabel?: string;
    showUnitCaption?: boolean;
    maxCells?: number;
    partialCells?: boolean;
    keepSmallSegments?: boolean;
    cellSize?: number;
    cellGap?: number;
    cellRadius?: number;
    strokeWidth?: number;
    width?: number | string;
    shape?: WaffleShape;
    icon?: WaffleIcon;
    variant?: WaffleVariant;
    emptyVariant?: WaffleVariant;
    colors?: string[];
    emptyColor?: string;
    showEmpty?: boolean;
    emptyLabel?: string;
    fillDirection?: WaffleFillDirection;
    startCorner?: WaffleStartCorner;
    pattern?: WafflePattern;
    legend?: WaffleLegendPosition;
    legendValue?: WaffleLegendValue;
    showEmptyInLegend?: boolean;
    toggleable?: boolean;
    hiddenIds?: string[];
    defaultHiddenIds?: string[];
    onHiddenChange?: (hiddenIds: string[]) => void;
    title?: React.ReactNode;
    headline?: React.ReactNode;
    caption?: React.ReactNode;
    animation?: WaffleAnimation;
    animationDuration?: number;
    interactive?: boolean;
    tooltip?: boolean;
    activeId?: string | null;
    onSegmentHover?: (segment: WaffleSegmentInfo | null) => void;
    onSegmentClick?: (segment: WaffleSegmentInfo) => void;
    formatValue?: (value: number) => string;
    locale?: string;
    formatPercent?: (percent: number) => string;
    renderTooltip?: (segment: WaffleSegmentInfo) => React.ReactNode;
    renderCell?: (cell: WaffleCellRenderProps) => React.ReactNode;
    ariaLabel?: string;
    valueLabel?: string;
}
