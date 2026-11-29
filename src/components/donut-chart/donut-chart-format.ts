const charWidthRatio = 0.58;

export const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export const estimateTextWidth = (text: string, fontSize: number): number => Math.ceil(text.length * fontSize * charWidthRatio);

export const truncateText = (text: string, maxWidth: number, fontSize: number): string => {
    if (estimateTextWidth(text, fontSize) <= maxWidth) return text;
    const chars = Math.floor(maxWidth / (fontSize * charWidthRatio)) - 1;
    return chars > 0 ? `${text.slice(0, chars).trimEnd()}…` : '';
};

export const createNumberFormatter = (locale: string) => {
    const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return (value: number): string => formatter.format(value);
};

export const createPercentFormatter = (locale: string) => {
    const formatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
    return (share: number): string => formatter.format(share);
};
