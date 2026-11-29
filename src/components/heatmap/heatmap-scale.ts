import { contrastRatio, parseColor } from '../../pdf/core/color';
import type { RgbaColor } from '../../pdf/core/color';
import type { HeatmapAggregate, HeatmapScaleOptions, HeatmapScheme, HeatmapSummary } from './heatmap-types';

type Ink = 'surface' | 'dark' | 'light';

interface SchemeStop {
    color: string;
    ink: Ink;
}

export interface HeatmapColor {
    color: string;
    ink: string;
}

export interface HeatmapScale {
    min: number;
    max: number;
    center?: number;
    discrete: boolean;
    buckets: number;
    t: (value: number) => number;
    level: (value: number) => number;
    color: (t: number) => HeatmapColor;
    bucketRange: (level: number) => [number, number];
    gradientStops: () => string;
    isEmpty: (value: number | null) => boolean;
}

const darkInk = '#111827';
const lightInk = '#ffffff';
const darkRgb = { r: 17, g: 24, b: 39 };
const lightRgb = { r: 255, g: 255, b: 255 };
const continuousBuckets = 5;
const maxSteps = 20;

const tint = (tone: string, percent: number) => `color-mix(in srgb, ${tone} ${percent}%, var(--eui-bg))`;

const toneScheme = (tone: string): SchemeStop[] => [
    { color: tint(tone, 12), ink: 'surface' },
    { color: tint(tone, 55), ink: 'surface' },
    { color: tone, ink: 'light' },
];

const hexScheme = (colors: string[]): SchemeStop[] => colors.map((color) => ({ color, ink: 'surface' }));

const githubBase = '#1a7f37';

const schemes: Record<HeatmapScheme, SchemeStop[]> = {
    primary: toneScheme('var(--eui-primary)'),
    success: toneScheme('#15803d'),
    warning: toneScheme('#b45309'),
    danger: toneScheme('#dc2626'),
    info: toneScheme('#0e7490'),
    github: [
        { color: tint(githubBase, 28), ink: 'surface' },
        { color: tint(githubBase, 52), ink: 'surface' },
        { color: tint(githubBase, 78), ink: 'light' },
        { color: githubBase, ink: 'light' },
    ],
    heat: hexScheme(['#fef3c7', '#fcd34d', '#f97316', '#dc2626', '#7f1d1d']),
    ocean: hexScheme(['#e0f2fe', '#7dd3fc', '#0ea5e9', '#0369a1', '#0c4a6e']),
    viridis: hexScheme(['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725']),
    magma: hexScheme(['#000004', '#3b0f70', '#8c2981', '#de4968', '#fe9f6d', '#fcfdbf']),
    diverging: [
        { color: '#1d4ed8', ink: 'light' },
        { color: tint('#2563eb', 40), ink: 'surface' },
        { color: 'var(--eui-bg-subtle)', ink: 'surface' },
        { color: tint('#dc2626', 40), ink: 'surface' },
        { color: '#b91c1c', ink: 'light' },
    ],
    spectral: hexScheme(['#9e0142', '#f46d43', '#fee08b', '#e6f598', '#66c2a5', '#5e4fa2']),
};

const inkColor = (ink: Ink) => (ink === 'surface' ? 'var(--eui-text)' : ink === 'dark' ? darkInk : lightInk);

const readableInk = (rgb: RgbaColor): string => (contrastRatio(darkRgb, rgb) >= contrastRatio(lightRgb, rgb) ? darkInk : lightInk);

const toRgb = (color: string): RgbaColor | null => {
    if (color.includes('var(') || color.includes('color-mix')) return null;
    return parseColor(color);
};

const clamp01 = (value: number) => (value <= 0 ? 0 : value >= 1 ? 1 : value);

const prepareStops = (options: HeatmapScaleOptions): { stops: SchemeStop[]; rgb: (RgbaColor | null)[] } => {
    const custom = options.colors?.filter((c) => typeof c === 'string' && c.trim().length > 0);
    let stops: SchemeStop[];
    if (custom && custom.length > 0) {
        stops = custom.map((color, index) => {
            const rgb = toRgb(color);
            const position = custom.length === 1 ? 1 : index / (custom.length - 1);
            const ink: Ink = rgb ? (readableInk(rgb) === darkInk ? 'dark' : 'light') : position < 0.5 ? 'surface' : 'light';
            return { color, ink };
        });
        if (stops.length === 1) stops = [{ color: tint(stops[0].color, 12), ink: 'surface' }, stops[0]];
    } else {
        stops = schemes[options.scheme ?? 'primary'] ?? schemes.primary;
    }
    if (options.reverse) stops = [...stops].reverse();
    return { stops, rgb: stops.map((stop) => toRgb(stop.color)) };
};

const createColorFn = (stops: SchemeStop[], rgb: (RgbaColor | null)[]) => {
    const allRgb = rgb.every((c) => c !== null);
    const cache = new Map<number, HeatmapColor>();
    return (input: number): HeatmapColor => {
        const t = Math.round(clamp01(input) * 1000) / 1000;
        const cached = cache.get(t);
        if (cached) return cached;
        const n = stops.length;
        const position = t * (n - 1);
        const i = Math.min(n - 2, Math.floor(position));
        const f = position - i;
        let result: HeatmapColor;
        if (allRgb) {
            const a = rgb[i] as RgbaColor;
            const b = rgb[i + 1] as RgbaColor;
            const mixed = {
                r: Math.round(a.r + (b.r - a.r) * f),
                g: Math.round(a.g + (b.g - a.g) * f),
                b: Math.round(a.b + (b.b - a.b) * f),
                a: a.a + (b.a - a.a) * f,
            };
            result = { color: `rgba(${mixed.r}, ${mixed.g}, ${mixed.b}, ${Math.round(mixed.a * 1000) / 1000})`, ink: readableInk(mixed) };
        } else {
            const ink = inkColor(stops[Math.round(position)].ink);
            if (f < 0.005) result = { color: stops[i].color, ink };
            else if (f > 0.995) result = { color: stops[i + 1].color, ink };
            else result = { color: `color-mix(in oklab, ${stops[i].color}, ${stops[i + 1].color} ${Math.round(f * 1000) / 10}%)`, ink };
        }
        cache.set(t, result);
        return result;
    };
};

const upperBound = (sorted: number[], value: number) => {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sorted[mid] <= value) lo = mid + 1;
        else hi = mid;
    }
    return lo;
};

type CurveType = 'linear' | 'sqrt' | 'log';

const curve = (type: CurveType, distance: number, span: number) => {
    if (span <= 0) return 1;
    const d = Math.max(0, Math.min(distance, span));
    if (type === 'sqrt') return Math.sqrt(d / span);
    if (type === 'log') return Math.log1p(d) / Math.log1p(span);
    return d / span;
};

const curveInverse = (type: CurveType, fraction: number, span: number) => {
    const f = clamp01(fraction);
    if (type === 'sqrt') return f * f * span;
    if (type === 'log') return Math.expm1(f * Math.log1p(span));
    return f * span;
};

export const toFinite = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

export const finiteOr = (value: number | undefined, fallback: number, minimum: number): number => {
    const numeric = toFinite(value);
    return numeric === null ? fallback : Math.max(minimum, numeric);
};

const minOf = (values: number[]) => values.reduce((m, v) => (v < m ? v : m), values[0]);
const maxOf = (values: number[]) => values.reduce((m, v) => (v > m ? v : m), values[0]);

export const createHeatmapScale = (values: number[], options: HeatmapScaleOptions): HeatmapScale => {
    const zeroIsEmpty = Boolean(options.zeroIsEmpty);
    const domainValues = zeroIsEmpty ? values.filter((v) => v !== 0) : values;
    let min = toFinite(options.min) ?? (domainValues.length ? minOf(domainValues) : 0);
    let max = toFinite(options.max) ?? (domainValues.length ? maxOf(domainValues) : 1);
    if (min > max) [min, max] = [max, min];
    const span = max - min;
    const rawCenter = toFinite(options.center);
    const center = rawCenter !== null && rawCenter >= min && rawCenter <= max ? rawCenter : undefined;
    const scaleType = options.scaleType ?? 'linear';
    const sorted = scaleType === 'quantile' ? [...domainValues].sort((a, b) => a - b) : [];

    const continuous = (value: number): number => {
        if (scaleType === 'quantile') {
            if (sorted.length === 0) return 0;
            if (sorted.length === 1) return value >= sorted[0] ? 1 : 0;
            const count = upperBound(sorted, value);
            return clamp01((count - 1) / (sorted.length - 1));
        }
        if (span === 0) return center !== undefined ? 0.5 : value === 0 && !zeroIsEmpty ? 0 : 1;
        const type = scaleType as CurveType;
        if (center !== undefined) {
            if (value < center) return 0.5 - 0.5 * curve(type, center - value, center - min);
            return 0.5 + 0.5 * curve(type, value - center, max - center);
        }
        return curve(type, value - min, span);
    };

    const invert = (fraction: number): number => {
        if (scaleType === 'quantile') {
            if (sorted.length === 0) return min;
            return sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(clamp01(fraction) * (sorted.length - 1))))];
        }
        const type = scaleType as CurveType;
        if (center !== undefined) {
            if (fraction < 0.5) return center - curveInverse(type, (0.5 - fraction) * 2, center - min);
            return center + curveInverse(type, (fraction - 0.5) * 2, max - center);
        }
        return min + curveInverse(type, fraction, span);
    };

    const thresholds = (options.thresholds ?? [])
        .map((v) => toFinite(v))
        .filter((v): v is number => v !== null)
        .sort((a, b) => a - b)
        .filter((v, i, arr) => i === 0 || v !== arr[i - 1]);
    const rawSteps = toFinite(options.steps);
    const steps = rawSteps !== null && rawSteps >= 1 ? Math.min(maxSteps, Math.round(rawSteps)) : 0;
    const discrete = thresholds.length > 0 || steps > 0;
    const buckets = thresholds.length > 0 ? thresholds.length + 1 : steps > 0 ? steps : continuousBuckets;

    const level = (value: number): number => {
        if (thresholds.length > 0) return upperBound(thresholds, value);
        return Math.min(buckets - 1, Math.floor(continuous(value) * buckets));
    };

    const t = (value: number): number => {
        if (!discrete) return continuous(value);
        return buckets === 1 ? 1 : level(value) / (buckets - 1);
    };

    const bucketRange = (index: number): [number, number] => {
        if (thresholds.length > 0) {
            const lower = index === 0 ? Math.min(min, thresholds[0]) : thresholds[index - 1];
            const upper = index >= thresholds.length ? Math.max(max, thresholds[thresholds.length - 1]) : thresholds[index];
            return [lower, upper];
        }
        return [invert(index / buckets), invert((index + 1) / buckets)];
    };

    const { stops, rgb } = prepareStops(options);
    const color = createColorFn(stops, rgb);

    const gradientStops = (): string => {
        if (discrete) {
            const parts: string[] = [];
            for (let i = 0; i < buckets; i++) {
                const c = color(buckets === 1 ? 1 : i / (buckets - 1)).color;
                parts.push(`${c} ${(i / buckets) * 100}%`, `${c} ${((i + 1) / buckets) * 100}%`);
            }
            return parts.join(', ');
        }
        const samples = 12;
        return Array.from({ length: samples + 1 }, (_, i) => `${color(i / samples).color} ${(i / samples) * 100}%`).join(', ');
    };

    const isEmpty = (value: number | null) => value === null || (zeroIsEmpty && value === 0);

    return { min, max, center, discrete, buckets, t, level, color, bucketRange, gradientStops, isEmpty };
};

export interface NumberFormatters {
    format: (value: number) => string;
    compact: (value: number) => string;
}

const formatterCache = new Map<string, NumberFormatters>();

export const getNumberFormatters = (locale?: string): NumberFormatters => {
    const cacheKey = locale ?? '';
    const cached = formatterCache.get(cacheKey);
    if (cached) return cached;
    const full = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const short = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
    const format = (value: number) => full.format(value);
    const formatters: NumberFormatters = {
        format,
        compact: (value: number) => (Math.abs(value) >= 10000 ? short.format(value) : format(value)),
    };
    formatterCache.set(cacheKey, formatters);
    return formatters;
};

export const aggregateValues = (values: number[], mode: HeatmapAggregate): number | null => {
    if (values.length === 0) return null;
    switch (mode) {
        case 'avg':
            return values.reduce((s, v) => s + v, 0) / values.length;
        case 'min':
            return minOf(values);
        case 'max':
            return maxOf(values);
        case 'count':
            return values.length;
        case 'last':
            return values[values.length - 1];
        default:
            return values.reduce((s, v) => s + v, 0);
    }
};

export const summarize = (values: number[], summary: HeatmapSummary): number | null => {
    if (typeof summary === 'function') {
        const result = summary(values);
        return toFinite(result);
    }
    if (summary === 'count') return values.length;
    return aggregateValues(values, summary);
};
