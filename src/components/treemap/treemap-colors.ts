import { colorToHex, parseColor } from '../../pdf/core/color';
import type { RgbaColor } from '../../pdf/core/color';
import { getReadableTextColor } from '../../utils/color-tone';
import type {
    TreemapCategoricalScheme,
    TreemapColorMode,
    TreemapColorScale,
    TreemapColorScheme,
    TreemapDivergingScheme,
    TreemapSequentialScheme,
} from './treemap-types';
import type { TreemapItem } from './treemap-utils';

export const categoricalSchemes: Record<TreemapCategoricalScheme, string[]> = {
    default: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6'],
    vivid: ['#2563eb', '#db2777', '#16a34a', '#ea580c', '#7c3aed', '#0891b2', '#ca8a04', '#dc2626', '#4f46e5', '#059669'],
    pastel: ['#93c5fd', '#86efac', '#fcd34d', '#fca5a5', '#c4b5fd', '#67e8f9', '#f9a8d4', '#bef264', '#fdba74', '#5eead4'],
    earth: ['#a16207', '#4d7c0f', '#9a3412', '#0f766e', '#7c2d12', '#65a30d', '#b45309', '#115e59', '#854d0e', '#3f6212'],
    ocean: ['#0369a1', '#0e7490', '#1d4ed8', '#0f766e', '#4338ca', '#0284c7', '#0891b2', '#2563eb', '#0d9488', '#4f46e5'],
};

export const sequentialSchemes: Record<TreemapSequentialScheme, string[]> = {
    blues: ['#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
    greens: ['#dcfce7', '#86efac', '#22c55e', '#15803d', '#14532d'],
    purples: ['#ede9fe', '#c4b5fd', '#8b5cf6', '#6d28d9', '#4c1d95'],
    heat: ['#fef3c7', '#fcd34d', '#f59e0b', '#ea580c', '#b91c1c'],
    viridis: ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'],
};

export const divergingSchemes: Record<TreemapDivergingScheme, string[]> = {
    'red-green': ['#b91c1c', '#ef4444', '#fde68a', '#22c55e', '#15803d'],
    'red-blue': ['#b91c1c', '#f87171', '#fef3c7', '#60a5fa', '#1d4ed8'],
};

const isCategorical = (scheme: TreemapColorScheme): scheme is TreemapCategoricalScheme => scheme in categoricalSchemes;
const isSequential = (scheme: TreemapColorScheme): scheme is TreemapSequentialScheme => scheme in sequentialSchemes;
const isDiverging = (scheme: TreemapColorScheme): scheme is TreemapDivergingScheme => scheme in divergingSchemes;

const white: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

const parseCache = new Map<string, RgbaColor | null>();

const parse = (color: string): RgbaColor | null => {
    if (parseCache.has(color)) return parseCache.get(color) ?? null;
    const parsed = parseColor(color);
    const result = parsed && parsed.a > 0 ? parsed : null;
    if (parseCache.size > 512) parseCache.clear();
    parseCache.set(color, result);
    return result;
};

export const mixColors = (from: string, to: string | RgbaColor, amount: number): string => {
    const a = parse(from);
    const b = typeof to === 'string' ? parse(to) : to;
    if (!a || !b) return from;
    const t = Math.min(1, Math.max(0, amount));
    return colorToHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
};

export const interpolateStops = (stops: string[], t: number): string => {
    if (stops.length === 0) return '#3b82f6';
    if (stops.length === 1) return stops[0];
    const clamped = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
    const position = clamped * (stops.length - 1);
    const index = Math.min(stops.length - 2, Math.floor(position));
    return mixColors(stops[index], stops[index + 1], position - index);
};

const transform = (value: number, scale: TreemapColorScale): number => {
    if (scale === 'sqrt') return Math.sign(value) * Math.sqrt(Math.abs(value));
    if (scale === 'log') return Math.sign(value) * Math.log10(Math.abs(value) + 1);
    return value;
};

export interface ColorContext {
    mode: TreemapColorMode;
    scheme: TreemapColorScheme;
    colors?: string[];
    scale: TreemapColorScale;
    domain: [number, number];
    midpoint: number;
}

export const paletteFor = (mode: TreemapColorMode, scheme: TreemapColorScheme, colors?: string[]): string[] => {
    if (colors && colors.length > 0) return colors;
    if (mode === 'value') return isSequential(scheme) ? sequentialSchemes[scheme] : sequentialSchemes.blues;
    if (mode === 'diverging') return isDiverging(scheme) ? divergingSchemes[scheme] : divergingSchemes['red-green'];
    return isCategorical(scheme) ? categoricalSchemes[scheme] : categoricalSchemes.default;
};

export const metricOf = <T>(item: TreemapItem<T>, mode: TreemapColorMode): number | null =>
    mode === 'diverging' ? item.colorValue : (item.colorValue ?? item.value);

export const computeDomain = (metrics: number[], mode: TreemapColorMode, midpoint: number, override?: [number, number]): [number, number] => {
    if (override && Number.isFinite(override[0]) && Number.isFinite(override[1]) && override[0] !== override[1]) {
        return override[0] < override[1] ? override : [override[1], override[0]];
    }
    const finite = metrics.filter((value) => Number.isFinite(value));
    if (finite.length === 0) return [0, 1];
    if (mode === 'diverging') {
        const spread = Math.max(...finite.map((value) => Math.abs(value - midpoint)));
        return spread > 0 ? [midpoint - spread, midpoint + spread] : [midpoint - 1, midpoint + 1];
    }
    const lo = Math.min(...finite);
    const hi = Math.max(...finite);
    return lo === hi ? [lo - 1, hi + 1] : [lo, hi];
};

export const scaleRatio = (value: number, context: ColorContext): number => {
    const { domain, scale, mode, midpoint } = context;
    if (mode === 'diverging') {
        const low = transform(domain[0] - midpoint, scale);
        const high = transform(domain[1] - midpoint, scale);
        const v = transform(value - midpoint, scale);
        if (v < 0) return low < 0 ? 0.5 - 0.5 * Math.min(1, v / low) : 0.5;
        return high > 0 ? 0.5 + 0.5 * Math.min(1, v / high) : 0.5;
    }
    const low = transform(domain[0], scale);
    const high = transform(domain[1], scale);
    if (high === low) return 0.5;
    return (transform(value, scale) - low) / (high - low);
};

const branchOf = <T>(item: TreemapItem<T>, viewRoot: TreemapItem<T>): TreemapItem<T> => {
    let current = item;
    while (current.parent && current.parent !== viewRoot) current = current.parent;
    return current;
};

const inheritedColor = <T>(item: TreemapItem<T>, viewRoot: TreemapItem<T>): string | undefined => {
    let current: TreemapItem<T> | null = item;
    while (current && current !== viewRoot) {
        if (current.color) return current.color;
        current = current.parent;
    }
    return undefined;
};

export const neutralColor = 'var(--eui-border-subtle)';

export const resolveItemColor = <T>(item: TreemapItem<T>, viewRoot: TreemapItem<T>, context: ColorContext): string => {
    if (item.color) return item.color;
    const palette = paletteFor(context.mode, context.scheme, context.colors);
    const level = Math.max(1, item.depth - viewRoot.depth);
    if (context.mode === 'value' || context.mode === 'diverging') {
        const metric = metricOf(item, context.mode);
        if (metric === null) return neutralColor;
        return interpolateStops(palette, scaleRatio(metric, context));
    }
    if (context.mode === 'depth') {
        const base = inheritedColor(item, viewRoot) ?? palette[(level - 1) % palette.length];
        return item.index % 2 === 1 ? mixColors(base, white, 0.12) : base;
    }
    if (context.mode === 'single') {
        const base = inheritedColor(item, viewRoot) ?? palette[0];
        return mixColors(base, white, Math.min(0.45, (level - 1) * 0.14 + (item.index % 4) * 0.06));
    }
    const branch = branchOf(item, viewRoot);
    const base = inheritedColor(item, viewRoot) ?? palette[branch.index % palette.length];
    if (branch === item) return base;
    return mixColors(base, white, Math.min(0.5, (level - 1) * 0.1 + (item.index % 4) * 0.07));
};

export const readableText = (color: string): string => (parse(color) ? getReadableTextColor(color, '#000000', '#ffffff') : 'var(--eui-text)');

export const legendStops = (palette: string[]): string => palette.map((color, i) => `${color} ${Math.round((i / Math.max(1, palette.length - 1)) * 100)}%`).join(', ');
