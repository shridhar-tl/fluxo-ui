import type React from 'react';

export type HeatmapScheme =
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'github'
    | 'heat'
    | 'ocean'
    | 'viridis'
    | 'magma'
    | 'diverging'
    | 'spectral';

export type HeatmapScaleType = 'linear' | 'sqrt' | 'log' | 'quantile';
export type HeatmapCellShape = 'square' | 'rounded' | 'circle';
export type HeatmapCellStyle = 'fill' | 'bubble';
export type HeatmapLegendMode = 'gradient' | 'steps' | 'none';
export type HeatmapLegendPosition = 'top' | 'bottom' | 'right';
export type HeatmapHighlight = 'none' | 'cell' | 'crosshair';
export type HeatmapSelectionMode = 'none' | 'single' | 'multiple';
export type HeatmapAggregate = 'sum' | 'avg' | 'min' | 'max' | 'count' | 'last';
export type HeatmapSummary = 'sum' | 'avg' | 'min' | 'max' | 'count' | ((values: number[]) => number);
export type HeatmapValue = number | null | undefined;

export interface HeatmapCellInfo {
    key: string;
    row: number;
    column: number;
    x: string;
    y: string;
    value: number | null;
    level: number;
    label?: string;
    date?: string;
    meta?: unknown;
}

export interface HeatmapScaleOptions {
    scheme?: HeatmapScheme;
    colors?: string[];
    reverse?: boolean;
    scaleType?: HeatmapScaleType;
    steps?: number;
    thresholds?: number[];
    min?: number;
    max?: number;
    center?: number;
    emptyColor?: string;
    zeroIsEmpty?: boolean;
}

export interface HeatmapSharedProps extends HeatmapScaleOptions {
    cellGap?: number;
    cellShape?: HeatmapCellShape;
    cellRadius?: number;
    cellStyle?: HeatmapCellStyle;
    showValues?: boolean;
    valueTextColor?: string;
    formatValue?: (value: number) => string;
    valueLabel?: string;
    legend?: HeatmapLegendMode;
    legendPosition?: HeatmapLegendPosition;
    legendLabels?: [string, string];
    legendTitle?: string;
    interactiveLegend?: boolean;
    highlight?: HeatmapHighlight;
    showTooltip?: boolean;
    renderTooltip?: (cell: HeatmapCellInfo) => React.ReactNode;
    renderCell?: (cell: HeatmapCellInfo) => React.ReactNode;
    cellClassName?: (cell: HeatmapCellInfo) => string | undefined;
    onCellClick?: (cell: HeatmapCellInfo, event: React.MouseEvent | React.KeyboardEvent) => void;
    onCellHover?: (cell: HeatmapCellInfo | null) => void;
    selectionMode?: HeatmapSelectionMode;
    selectedKeys?: string[];
    defaultSelectedKeys?: string[];
    onSelectionChange?: (keys: string[], cells: HeatmapCellInfo[]) => void;
    animate?: boolean;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    ariaLabel?: string;
    locale?: string;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
}

export interface HeatmapCellDatum {
    x: string | number;
    y: string | number;
    value: HeatmapValue;
    label?: string;
    color?: string;
    meta?: unknown;
}

export interface HeatmapProps extends HeatmapSharedProps {
    data?: HeatmapValue[][] | HeatmapCellDatum[];
    xLabels?: (string | number)[];
    yLabels?: (string | number)[];
    aggregate?: HeatmapAggregate;
    cellSize?: number | 'auto';
    cellHeight?: number;
    minCellSize?: number;
    xAxisPosition?: 'top' | 'bottom' | 'none';
    yAxisPosition?: 'left' | 'right' | 'none';
    xLabelOrientation?: 'horizontal' | 'vertical';
    xLabelInterval?: number;
    formatXLabel?: (label: string, index: number) => string;
    formatYLabel?: (label: string, index: number) => string;
    xAxisTitle?: string;
    yAxisTitle?: string;
    rowSummary?: HeatmapSummary;
    columnSummary?: HeatmapSummary;
    summaryLabel?: string;
    formatSummary?: (value: number) => string;
}

export interface CalendarHeatmapDatum {
    date: string | Date;
    value: HeatmapValue;
    label?: string;
    color?: string;
    meta?: unknown;
}

export interface CalendarHeatmapProps extends HeatmapSharedProps {
    data?: CalendarHeatmapDatum[] | Record<string, HeatmapValue>;
    startDate?: string | Date;
    endDate?: string | Date;
    weekStart?: 0 | 1 | 6;
    orientation?: 'horizontal' | 'vertical';
    cellSize?: number;
    aggregate?: HeatmapAggregate;
    showMonthLabels?: boolean;
    showWeekdayLabels?: boolean | 'alternate';
    formatMonthLabel?: (date: Date) => string;
    formatWeekdayLabel?: (weekday: number) => string;
    formatDate?: (date: Date) => string;
    highlightToday?: boolean;
    scrollToEnd?: boolean;
}
