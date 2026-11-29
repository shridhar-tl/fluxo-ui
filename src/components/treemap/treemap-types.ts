import type React from 'react';

export type TreemapLayout = 'squarified' | 'binary' | 'slice' | 'dice' | 'slice-dice';
export type TreemapDisplay = 'nested' | 'leaves';
export type TreemapColorMode = 'category' | 'depth' | 'value' | 'diverging' | 'single';
export type TreemapCategoricalScheme = 'default' | 'vivid' | 'pastel' | 'earth' | 'ocean';
export type TreemapSequentialScheme = 'blues' | 'greens' | 'purples' | 'heat' | 'viridis';
export type TreemapDivergingScheme = 'red-green' | 'red-blue';
export type TreemapColorScheme = TreemapCategoricalScheme | TreemapSequentialScheme | TreemapDivergingScheme;
export type TreemapColorScale = 'linear' | 'sqrt' | 'log';
export type TreemapAppearance = 'flat' | 'bordered' | 'rounded' | 'gradient' | 'outline' | 'glass';
export type TreemapSize = 'sm' | 'md' | 'lg';
export type TreemapLabelPosition = 'top-left' | 'center' | 'bottom-left';
export type TreemapSelectionMode = 'none' | 'single' | 'multiple';
export type TreemapLegendPosition = 'top' | 'bottom' | 'right';
export type TreemapNodeKind = 'node' | 'other' | 'remainder';

export interface TreemapNode<T = unknown> {
    id?: string;
    label: string;
    value?: number | null;
    colorValue?: number | null;
    color?: string;
    children?: TreemapNode<T>[];
    disabled?: boolean;
    data?: T;
}

export type TreemapSort<T = unknown> = 'desc' | 'asc' | 'none' | ((a: TreemapNode<T>, b: TreemapNode<T>) => number);

export interface TreemapRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface TreemapNodeInfo<T = unknown> {
    id: string;
    label: string;
    value: number;
    colorValue: number | null;
    depth: number;
    level: number;
    percentOfParent: number;
    percentOfTotal: number;
    path: string[];
    ancestorIds: string[];
    parentId: string | null;
    isLeaf: boolean;
    kind: TreemapNodeKind;
    childCount: number;
    color: string;
    node: TreemapNode<T> | null;
}

export interface TreemapCellRenderContext<T = unknown> {
    info: TreemapNodeInfo<T>;
    rect: TreemapRect;
    isGroup: boolean;
    textColor: string;
    formattedValue: string;
    formattedPercent: string;
    showLabel: boolean;
    showValue: boolean;
    selected: boolean;
    hovered: boolean;
    drillable: boolean;
}

export interface TreemapProps<T = unknown> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
    data: TreemapNode<T>[];
    rootLabel?: string;
    width?: number | string;
    height?: number | string;
    layout?: TreemapLayout;
    aspectRatio?: number;
    sort?: TreemapSort<T>;
    display?: TreemapDisplay;
    maxDepth?: number;
    groupHeader?: boolean;
    headerHeight?: number;
    groupPadding?: number;
    gap?: number;
    radius?: number;
    appearance?: TreemapAppearance;
    size?: TreemapSize;
    colorMode?: TreemapColorMode;
    colorScheme?: TreemapColorScheme;
    colors?: string[];
    colorScale?: TreemapColorScale;
    colorDomain?: [number, number];
    colorMidpoint?: number;
    getColor?: (info: TreemapNodeInfo<T>) => string | undefined;
    showLabels?: boolean;
    showValues?: boolean;
    showPercent?: boolean;
    labelPosition?: TreemapLabelPosition;
    fitLabels?: boolean;
    minLabelWidth?: number;
    minLabelHeight?: number;
    formatValue?: (value: number, info: TreemapNodeInfo<T>) => string;
    formatColorValue?: (value: number, info: TreemapNodeInfo<T>) => string;
    colorValueLabel?: string;
    valueLabel?: string;
    renderLabel?: (context: TreemapCellRenderContext<T>) => React.ReactNode;
    renderCell?: (context: TreemapCellRenderContext<T>) => React.ReactNode;
    drillDown?: boolean;
    rootId?: string | null;
    defaultRootId?: string | null;
    onDrillChange?: (info: TreemapNodeInfo<T> | null) => void;
    showBreadcrumb?: boolean;
    selectionMode?: TreemapSelectionMode;
    selectedIds?: string[];
    defaultSelectedIds?: string[];
    onSelectionChange?: (ids: string[], nodes: TreemapNodeInfo<T>[]) => void;
    highlightOnHover?: boolean;
    tooltip?: boolean;
    renderTooltip?: (info: TreemapNodeInfo<T>) => React.ReactNode;
    onNodeClick?: (info: TreemapNodeInfo<T>, event: React.MouseEvent<HTMLDivElement> | React.KeyboardEvent<HTMLDivElement>) => void;
    onNodeHover?: (info: TreemapNodeInfo<T> | null) => void;
    legend?: boolean;
    legendPosition?: TreemapLegendPosition;
    othersThreshold?: number;
    othersLabel?: string;
    showRemainder?: boolean;
    remainderLabel?: string;
    animate?: boolean;
    animationDuration?: number;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    ariaLabel?: string;
}
