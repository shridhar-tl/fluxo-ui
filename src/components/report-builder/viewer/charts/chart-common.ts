import type { Row } from '../../data/value-utils';
import type { ChartComponentProps, ChartMarkerShape, ChartType } from '../../report-definition-types';

export interface ReportChartProps {
    type: ChartType;
    p: ChartComponentProps;
    rows: Row[];
    label: string;
    height: number;
    loading: boolean;
    exportMode: boolean;
    onDrill?: (row: Row) => void;
}

export const defaultChartHeight = 300;
export const minChartHeight = 120;
export const maxChartHeight = 2000;

export function legendProps(p: ChartComponentProps, exportMode: boolean) {
    return {
        showLegend: p.showLegend ?? true,
        legendPosition: p.legendPosition ?? 'top',
        legendToggleable: exportMode ? false : (p.legendToggleable ?? true),
    };
}

export function animationProps(p: ChartComponentProps, exportMode: boolean) {
    return { animate: exportMode ? false : (p.animate ?? true) };
}

export function definedNumber(value: number | undefined): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function solidMarker(shape: ChartMarkerShape | undefined): Exclude<ChartMarkerShape, 'none' | 'cross'> | 'none' | undefined {
    if (shape === 'cross') return 'diamond';
    return shape;
}

export function filledMarker(shape: ChartMarkerShape | undefined): Exclude<ChartMarkerShape, 'none'> | undefined {
    if (shape === 'none') return 'circle';
    return shape;
}

export function colorProps(p: ChartComponentProps) {
    return {
        gridColor: p.gridColor || undefined,
        axisColor: p.axisColor || undefined,
        valueLabelColor: p.dataLabelColor || undefined,
    };
}
