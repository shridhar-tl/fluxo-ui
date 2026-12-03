import type { LineChartYScale } from './line-chart-types';

export interface ValueDomain {
    min: number;
    max: number;
    ticks: number[];
    log: boolean;
}

export interface ValueExtent {
    min: number;
    max: number;
}

const maxTicks = 60;
const charWidthRatio = 0.58;
const pixelLimit = 1e6;

export const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const finiteOrUndefined = (value: number | undefined): number | undefined => (isFiniteNumber(value) ? value : undefined);

export const niceStep = (raw: number): number => {
    if (!(raw > 0) || !Number.isFinite(raw)) return 1;
    const exponent = Math.floor(Math.log10(raw));
    const magnitude = 10 ** exponent;
    const fraction = raw / magnitude;
    const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
    return nice * magnitude;
};

export const roundToStep = (value: number, step: number): number => {
    const decimals = Math.min(20, Math.max(0, 1 - Math.floor(Math.log10(step))));
    const rounded = Number(value.toFixed(decimals));
    return Object.is(rounded, -0) ? 0 : rounded;
};

const linearDomain = (extent: ValueExtent, tickCount: number, includeZero: boolean, minOverride?: number, maxOverride?: number, integer = false): ValueDomain => {
    let fixedMin = finiteOrUndefined(minOverride);
    let fixedMax = finiteOrUndefined(maxOverride);
    if (fixedMin !== undefined && fixedMax !== undefined && fixedMin > fixedMax) [fixedMin, fixedMax] = [fixedMax, fixedMin];
    let lo = fixedMin ?? (includeZero ? Math.min(0, extent.min) : extent.min);
    let hi = fixedMax ?? (includeZero ? Math.max(0, extent.max) : extent.max);
    if (fixedMin === undefined && fixedMax !== undefined && lo > hi) lo = hi - (Math.abs(hi) || 1);
    if (fixedMax === undefined && fixedMin !== undefined && hi < lo) hi = lo + (Math.abs(lo) || 1);
    if (hi <= lo) {
        const pad = Math.abs(lo) * 0.1 || 1;
        if (fixedMin === undefined) lo -= pad;
        if (fixedMax === undefined) hi += pad;
        if (hi <= lo) hi = lo + 1;
    }
    const rawStep = niceStep((hi - lo) / Math.max(1, tickCount));
    const step = integer ? Math.max(1, Math.ceil(rawStep)) : rawStep;
    const min = fixedMin ?? roundToStep(Math.floor(lo / step + 1e-9) * step, step);
    const max = fixedMax ?? roundToStep(Math.ceil(hi / step - 1e-9) * step, step);
    const ticks: number[] = [];
    const first = Math.ceil(min / step - 1e-9);
    for (let i = first; ticks.length < maxTicks; i++) {
        const tick = roundToStep(i * step, step);
        if (tick > max + step * 1e-9) break;
        ticks.push(tick);
    }
    if (fixedMin !== undefined && (!ticks.length || ticks[0] - min > step / 2)) ticks.unshift(min);
    if (fixedMax !== undefined && (!ticks.length || max - ticks[ticks.length - 1] > step / 2)) ticks.push(max);
    return { min, max, ticks, log: false };
};

const positiveOrUndefined = (value: number | undefined): number | undefined => (isFiniteNumber(value) && value > 0 ? value : undefined);

const logDomain = (extent: ValueExtent, tickCount: number, minOverride?: number, maxOverride?: number): ValueDomain => {
    const fixedMin = positiveOrUndefined(minOverride);
    const fixedMax = positiveOrUndefined(maxOverride);
    const loValue = fixedMin ?? (extent.min > 0 ? extent.min : 1);
    const hiValue = fixedMax ?? (extent.max > 0 ? extent.max : loValue * 10);
    let lo = Math.floor(Math.log10(Math.min(loValue, hiValue)) + 1e-9);
    let hi = Math.ceil(Math.log10(Math.max(loValue, hiValue)) - 1e-9);
    if (hi <= lo) hi = lo + 1;
    const min = fixedMin ?? 10 ** lo;
    const max = fixedMax ?? 10 ** hi;
    lo = Math.floor(Math.log10(min) + 1e-9);
    hi = Math.ceil(Math.log10(max) - 1e-9);
    const decades = hi - lo;
    const stride = Math.max(1, Math.ceil(decades / Math.max(2, tickCount)));
    const multipliers = decades <= 2 ? [1, 2, 5] : [1];
    const ticks: number[] = [];
    for (let e = lo; e <= hi && ticks.length < maxTicks; e += stride) {
        multipliers.forEach((m) => {
            const tick = Number((m * 10 ** e).toPrecision(12));
            if (tick >= min * (1 - 1e-9) && tick <= max * (1 + 1e-9)) ticks.push(tick);
        });
    }
    if (!ticks.length) ticks.push(min, max);
    return { min, max, ticks, log: true };
};

export const computeValueDomain = (
    extent: ValueExtent,
    tickCount: number,
    scale: LineChartYScale,
    includeZero: boolean,
    minOverride?: number,
    maxOverride?: number,
    integer = false,
): ValueDomain => (scale === 'log' ? logDomain(extent, tickCount, minOverride, maxOverride) : linearDomain(extent, tickCount, includeZero, minOverride, maxOverride, integer));

const clampPixel = (value: number) => Math.max(-pixelLimit, Math.min(pixelLimit, value));

export const createValueScale = (domain: ValueDomain, start: number, end: number) => {
    if (domain.log) {
        const lo = Math.log10(domain.min);
        const span = Math.log10(domain.max) - lo || 1;
        return (value: number): number => (value > 0 ? clampPixel(start + ((Math.log10(value) - lo) / span) * (end - start)) : start);
    }
    const span = domain.max - domain.min || 1;
    return (value: number): number => clampPixel(start + ((value - domain.min) / span) * (end - start));
};

export const createLinearScale = (from: number, to: number, start: number, end: number) => {
    const span = to - from || 1;
    return (value: number): number => clampPixel(start + ((value - from) / span) * (end - start));
};

export const linearTicks = (from: number, to: number, count: number): number[] => {
    if (!(to > from)) return [from];
    const step = niceStep((to - from) / Math.max(1, count));
    const ticks: number[] = [];
    const first = Math.ceil(from / step - 1e-9);
    for (let i = first; ticks.length < maxTicks; i++) {
        const tick = roundToStep(i * step, step);
        if (tick > to + step * 1e-9) break;
        if (tick >= from - step * 1e-9) ticks.push(tick);
    }
    return ticks;
};

export const estimateTextWidth = (text: string, fontSize: number): number => Math.ceil(text.length * fontSize * charWidthRatio);

export const truncateText = (text: string, maxWidth: number, fontSize: number): string => {
    if (estimateTextWidth(text, fontSize) <= maxWidth) return text;
    const chars = Math.floor(maxWidth / (fontSize * charWidthRatio)) - 1;
    return chars > 0 ? `${text.slice(0, chars).trimEnd()}…` : '…';
};

export const labelStride = (labelWidth: number, spacing: number, gap: number): number =>
    spacing > 0 ? Math.max(1, Math.ceil((labelWidth + gap) / spacing)) : 1;

export const createNumberFormatter = (locale: string) => {
    const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return (value: number): string => formatter.format(value);
};

export const createTickFormatter = (locale: string) => {
    const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
    return (value: number): string => (Math.abs(value) >= 10000 ? compact.format(value) : plain.format(value));
};
