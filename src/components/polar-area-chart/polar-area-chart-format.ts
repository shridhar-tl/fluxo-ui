const charWidthRatio = 0.58;
const maxTicks = 40;

export const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export const estimateTextWidth = (text: string, fontSize: number): number => Math.ceil(text.length * fontSize * charWidthRatio);

export const truncateText = (text: string, maxWidth: number, fontSize: number): string => {
    if (estimateTextWidth(text, fontSize) <= maxWidth) return text;
    const chars = Math.floor(maxWidth / (fontSize * charWidthRatio)) - 1;
    return chars > 0 ? `${text.slice(0, chars).trimEnd()}…` : '…';
};

export const createNumberFormatter = (locale: string) => {
    const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return (value: number): string => formatter.format(value);
};

export const createTickFormatter = (locale: string) => {
    const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
    return (value: number): string => (Math.abs(value) >= 10000 ? compact.format(value) : plain.format(value));
};

export const createPercentFormatter = (locale: string) => {
    const formatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
    return (ratio: number): string => formatter.format(ratio);
};

const stepFactors = [0.6, 0.8, 1];

const niceStep = (raw: number): number => {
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

export interface RadialDomain {
    min: number;
    max: number;
    ticks: number[];
}

export const radialDomain = (lo: number, hi: number, tickCount: number, fixedMin?: number, fixedMax?: number): RadialDomain => {
    let min = isFiniteNumber(fixedMin) ? fixedMin : Math.min(0, lo);
    let max = isFiniteNumber(fixedMax) ? fixedMax : Math.max(min, hi);
    if (max < min) [min, max] = [max, min];
    if (max === min) max = min + (Math.abs(min) || 1);
    const count = Math.max(1, Math.round(tickCount));
    const raw = (max - min) / count;
    const span = max - min;
    const step = isFiniteNumber(fixedMax)
        ? niceStep(raw)
        : stepFactors
              .map((factor) => niceStep(raw * factor))
              .filter((candidate) => Math.ceil(span / candidate - 1e-9) <= count + 2)
              .reduce((best, candidate) => (Math.ceil(span / candidate - 1e-9) * candidate < Math.ceil(span / best - 1e-9) * best ? candidate : best), niceStep(raw));
    if (!isFiniteNumber(fixedMin)) min = roundToStep(Math.floor(min / step + 1e-9) * step, step);
    if (!isFiniteNumber(fixedMax)) max = roundToStep(Math.ceil(max / step - 1e-9) * step, step);
    const ticks: number[] = [];
    const first = Math.floor(min / step + 1e-9) + 1;
    for (let i = first; ticks.length < maxTicks; i++) {
        const tick = roundToStep(i * step, step);
        if (tick > max + step * 1e-9) break;
        if (tick > min + step * 1e-9 && max - tick > step * 0.35) ticks.push(tick);
    }
    ticks.push(max);
    return { min, max, ticks };
};

export const wrapText = (text: string, maxWidth: number, fontSize: number, maxLines: number): string[] => {
    if (estimateTextWidth(text, fontSize) <= maxWidth || maxLines <= 1) return [truncateText(text, maxWidth, fontSize)];
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';
    let index = 0;
    for (; index < words.length; index++) {
        const next = current ? `${current} ${words[index]}` : words[index];
        if (!current || estimateTextWidth(next, fontSize) <= maxWidth) {
            current = next;
            continue;
        }
        if (lines.length === maxLines - 1) break;
        lines.push(current);
        current = words[index];
    }
    lines.push(index < words.length ? `${current} ${words.slice(index).join(' ')}` : current);
    return lines.map((line) => truncateText(line, maxWidth, fontSize));
};
