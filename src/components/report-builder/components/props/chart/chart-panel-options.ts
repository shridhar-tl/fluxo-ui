import type { ListItem } from '../../../../../types';
import type { ChartComponentProps, ChartType } from '../../../report-definition-types';

export type ChartUpdate = (patch: Partial<ChartComponentProps>) => void;

export interface ChartTabProps {
    chartType: ChartType;
    p: ChartComponentProps;
    update: ChartUpdate;
}

export const chartTypeOptions: ListItem[] = [
    { value: 'chart-bar', label: 'Bar' },
    { value: 'chart-horizontal-bar', label: 'Horizontal bar' },
    { value: 'chart-stacked-bar', label: 'Stacked bar' },
    { value: 'chart-line', label: 'Line' },
    { value: 'chart-area', label: 'Area' },
    { value: 'chart-pie', label: 'Pie' },
    { value: 'chart-donut', label: 'Donut' },
    { value: 'chart-polar-area', label: 'Polar area' },
    { value: 'chart-radar', label: 'Radar' },
    { value: 'chart-scatter', label: 'Scatter' },
    { value: 'chart-bubble', label: 'Bubble' },
];

export const chartTypeLabels: Record<ChartType, string> = {
    'chart-bar': 'Bar Chart',
    'chart-horizontal-bar': 'Horizontal Bar Chart',
    'chart-stacked-bar': 'Stacked Bar Chart',
    'chart-line': 'Line Chart',
    'chart-area': 'Area Chart',
    'chart-pie': 'Pie Chart',
    'chart-donut': 'Donut Chart',
    'chart-polar-area': 'Polar Area Chart',
    'chart-radar': 'Radar Chart',
    'chart-scatter': 'Scatter Chart',
    'chart-bubble': 'Bubble Chart',
};

export const aggregationOptions: ListItem[] = [
    { value: 'sum', label: 'Sum' },
    { value: 'avg', label: 'Average' },
    { value: 'count', label: 'Count of rows' },
    { value: 'min', label: 'Minimum' },
    { value: 'max', label: 'Maximum' },
    { value: 'none', label: 'None (one point per row)' },
];

export const sortOptions: ListItem[] = [
    { value: 'none', label: 'Data order' },
    { value: 'label-asc', label: 'Label A → Z' },
    { value: 'label-desc', label: 'Label Z → A' },
    { value: 'value-asc', label: 'Value low → high' },
    { value: 'value-desc', label: 'Value high → low' },
];

export const valueFormatOptions: ListItem[] = [
    { value: '', label: 'Automatic' },
    { value: 'number', label: 'Number · 1,234.5' },
    { value: 'currency', label: 'Currency · $1,234.50' },
    { value: 'percent', label: 'Percent · 0.25 → 25%' },
    { value: 'short', label: 'Compact · 1.2K' },
];

export const legendPositionOptions: ListItem[] = [
    { value: 'top', label: 'Top' },
    { value: 'right', label: 'Right' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
];

export const titleAlignOptions: ListItem[] = [
    { value: 'start', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'end', label: 'Right' },
];

export const legendValueOptions: ListItem[] = [
    { value: 'none', label: 'None' },
    { value: 'value', label: 'Value' },
    { value: 'percent', label: 'Percent' },
];

export const tooltipModeOptions: ListItem[] = [
    { value: 'shared', label: 'All series' },
    { value: 'single', label: 'Hovered item' },
];

export const stackModeOptions: ListItem[] = [
    { value: 'none', label: 'Side by side' },
    { value: 'stacked', label: 'Stacked' },
    { value: 'percent', label: '100%' },
];

export const lineStackModeOptions: ListItem[] = [
    { value: 'none', label: 'Overlap' },
    { value: 'stacked', label: 'Stacked' },
    { value: 'percent', label: '100%' },
];

export const curveOptions: ListItem[] = [
    { value: 'linear', label: 'Straight' },
    { value: 'smooth', label: 'Smooth' },
    { value: 'step', label: 'Step' },
];

export const radarCurveOptions: ListItem[] = [
    { value: 'linear', label: 'Straight' },
    { value: 'smooth', label: 'Smooth' },
];

export const lineStyleOptions: ListItem[] = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];

export const markerVisibilityOptions: ListItem[] = [
    { value: 'always', label: 'Always' },
    { value: 'hover', label: 'On hover' },
    { value: 'never', label: 'Never' },
];

export const markerShapeOptions: ListItem[] = [
    { value: 'circle', label: 'Circle' },
    { value: 'square', label: 'Square' },
    { value: 'diamond', label: 'Diamond' },
    { value: 'triangle', label: 'Triangle' },
    { value: 'cross', label: 'Cross' },
];

export const seriesMarkerOptions: ListItem[] = [{ value: '', label: 'Chart default' }, ...markerShapeOptions, { value: 'none', label: 'No marker' }];

export const fillOptions: ListItem[] = [
    { value: 'solid', label: 'Solid' },
    { value: 'gradient', label: 'Gradient' },
];

export const barLabelPositionOptions: ListItem[] = [
    { value: 'outside', label: 'Outside' },
    { value: 'inside-end', label: 'Inside end' },
    { value: 'center', label: 'Center' },
    { value: 'inside-start', label: 'Inside base' },
];

export const sliceLabelPositionOptions: ListItem[] = [
    { value: 'auto', label: 'Auto' },
    { value: 'inside', label: 'Inside' },
    { value: 'outside', label: 'Outside' },
];

export const sliceLabelContentOptions: ListItem[] = [
    { value: 'percent', label: 'Percent' },
    { value: 'value', label: 'Value' },
    { value: 'label', label: 'Label' },
    { value: 'label-value', label: 'Label + value' },
    { value: 'label-percent', label: 'Label + percent' },
];

export const labelRotationOptions: ListItem[] = [
    { value: 'auto', label: 'Auto' },
    { value: '0', label: '0°' },
    { value: '45', label: '45°' },
    { value: '90', label: '90°' },
];

export const gridStyleOptions: ListItem[] = lineStyleOptions;

export const radarShapeOptions: ListItem[] = [
    { value: 'polygon', label: 'Polygon' },
    { value: 'circle', label: 'Circle' },
];

export const seriesKindOptions: ListItem[] = [
    { value: 'bar', label: 'Bars' },
    { value: 'line', label: 'Line' },
];

export const seriesAxisOptions: ListItem[] = [
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
];

export const aspectRatioOptions: ListItem[] = [
    { value: '', label: 'Fixed height' },
    { value: '3', label: 'Panorama · 3:1' },
    { value: '2', label: 'Wide · 2:1' },
    { value: '1.7778', label: 'Widescreen · 16:9' },
    { value: '1.3333', label: 'Classic · 4:3' },
    { value: '1', label: 'Square · 1:1' },
];

export interface PalettePreset {
    id: string;
    label: string;
    colors: string[];
}

export const palettePresets: PalettePreset[] = [
    { id: 'ocean', label: 'Ocean', colors: ['#0369a1', '#0891b2', '#0d9488', '#2563eb', '#4f46e5', '#7c3aed'] },
    { id: 'sunset', label: 'Sunset', colors: ['#dc2626', '#ea580c', '#d97706', '#db2777', '#9333ea', '#be123c'] },
    { id: 'forest', label: 'Forest', colors: ['#15803d', '#65a30d', '#0f766e', '#a16207', '#4d7c0f', '#047857'] },
    { id: 'vivid', label: 'Vivid', colors: ['#2563eb', '#e11d48', '#16a34a', '#f59e0b', '#9333ea', '#0891b2'] },
    { id: 'slate', label: 'Slate', colors: ['#1e293b', '#475569', '#64748b', '#94a3b8', '#334155', '#0f172a'] },
];

export const defaultSeriesColors = ['#4f46e5', '#0d9488', '#d97706', '#db2777', '#0284c7', '#65a30d', '#7c3aed', '#dc2626'];

export const isBarType = (t: ChartType): boolean => t === 'chart-bar' || t === 'chart-horizontal-bar' || t === 'chart-stacked-bar';
export const isLineType = (t: ChartType): boolean => t === 'chart-line' || t === 'chart-area';
export const isSliceType = (t: ChartType): boolean => t === 'chart-pie' || t === 'chart-donut';
export const isPolarType = (t: ChartType): boolean => t === 'chart-polar-area';
export const isRadarType = (t: ChartType): boolean => t === 'chart-radar';
export const isPointType = (t: ChartType): boolean => t === 'chart-scatter' || t === 'chart-bubble';
export const isCategoryType = (t: ChartType): boolean => isBarType(t) || isLineType(t) || isRadarType(t);
export const usesLabelValueFields = (t: ChartType): boolean => isSliceType(t) || isPolarType(t);
export const hasCartesianAxes = (t: ChartType): boolean => isBarType(t) || isLineType(t) || isPointType(t);
export const hasRadialAxis = (t: ChartType): boolean => isRadarType(t) || isPolarType(t);

export function toOptionalNumber(value: string): number | undefined {
    if (!value.trim()) return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
}
