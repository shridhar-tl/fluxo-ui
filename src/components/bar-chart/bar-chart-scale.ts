export interface ValueDomain {
    min: number;
    max: number;
    ticks: number[];
}

export interface ValueExtent {
    min: number;
    max: number;
}

const maxTicks = 50;
const charWidthRatio = 0.58;

export const sanitizeValue = (value: number | null | undefined): number | null =>
    typeof value === 'number' && Number.isFinite(value) ? value : null;

const finiteOrUndefined = (value: number | undefined): number | undefined =>
    typeof value === 'number' && Number.isFinite(value) ? value : undefined;

export const niceStep = (raw: number): number => {
    if (!(raw > 0) || !Number.isFinite(raw)) return 1;
    const exponent = Math.floor(Math.log10(raw));
    const magnitude = 10 ** exponent;
    const fraction = raw / magnitude;
    const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
    return nice * magnitude;
};

const roundToStep = (value: number, step: number): number => {
    const decimals = Math.min(20, Math.max(0, 1 - Math.floor(Math.log10(step))));
    const rounded = Number(value.toFixed(decimals));
    return Object.is(rounded, -0) ? 0 : rounded;
};

export const computeValueDomain = (extent: ValueExtent, tickCount: number, minOverride?: number, maxOverride?: number, integer = false): ValueDomain => {
    let fixedMin = finiteOrUndefined(minOverride);
    let fixedMax = finiteOrUndefined(maxOverride);
    if (fixedMin !== undefined && fixedMax !== undefined && fixedMin > fixedMax) [fixedMin, fixedMax] = [fixedMax, fixedMin];
    let lo = fixedMin ?? Math.min(0, extent.min);
    let hi = fixedMax ?? Math.max(0, extent.max);
    if (fixedMin === undefined && fixedMax !== undefined && lo > hi) lo = Math.min(0, hi);
    if (fixedMax === undefined && fixedMin !== undefined && hi < lo) hi = Math.max(0, lo);
    if (hi <= lo) {
        if (fixedMax === undefined) hi = lo + (Math.abs(lo) || 1);
        else lo = hi - (Math.abs(hi) || 1);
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
    if (fixedMax !== undefined && max - ticks[ticks.length - 1] > step / 2) ticks.push(max);
    return { min, max, ticks };
};

export const clampToDomain = (value: number, domain: ValueDomain): number => Math.min(domain.max, Math.max(domain.min, value));

export const createValueScale = (domain: ValueDomain, start: number, end: number) => {
    const span = domain.max - domain.min || 1;
    return (value: number): number => start + ((clampToDomain(value, domain) - domain.min) / span) * (end - start);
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
