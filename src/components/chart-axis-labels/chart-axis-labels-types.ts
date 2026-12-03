import type React from 'react';

export type ChartAxisImageShape = 'circle' | 'rounded' | 'square';
export type ChartAxisLabelSide = 'bottom' | 'left';

export interface ChartAxisImageInput {
    src?: string;
    alt?: string;
    name?: string;
    shape?: ChartAxisImageShape;
}

export interface ChartAxisImageResolved {
    src?: string;
    alt?: string;
    name: string;
    shape: ChartAxisImageShape;
}

export interface ChartAxisLabelItem {
    key: string;
    index: number;
    left: number;
    top: number;
    width: number;
    height: number;
    side: ChartAxisLabelSide;
    text: string;
    image: ChartAxisImageResolved | null;
    active: boolean;
}

export type ChartAxisLabelRenderer = (item: ChartAxisLabelItem, renderDefault: () => React.ReactNode) => React.ReactNode;
export type ChartAxisLabelHandler = (item: ChartAxisLabelItem) => void;
