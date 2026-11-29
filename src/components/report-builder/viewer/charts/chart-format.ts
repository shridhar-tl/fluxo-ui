import type { ChartAxisConfig, ChartComponentProps, ChartValueFormat } from '../../report-definition-types';

export type NumberFormatter = (value: number) => string;

interface FormatSpec {
    format?: ChartValueFormat;
    decimals?: number;
    currencySymbol?: string;
    locale: string;
}

const defaultLocale = 'en-US';
const cacheLimit = 128;
const formatterCache = new Map<string, NumberFormatter>();

function clampDecimals(decimals: number | undefined, fallback: number): number {
    if (typeof decimals !== 'number' || !Number.isFinite(decimals)) return fallback;
    return Math.max(0, Math.min(10, Math.round(decimals)));
}

function safeNumberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
    try {
        return new Intl.NumberFormat(locale, options);
    } catch {
        return new Intl.NumberFormat(defaultLocale, options);
    }
}

function buildFormatter({ format, decimals, currencySymbol, locale }: FormatSpec): NumberFormatter {
    switch (format) {
        case 'currency': {
            const digits = clampDecimals(decimals, 2);
            const nf = safeNumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
            const symbol = currencySymbol ?? '$';
            return (value) => (value < 0 ? `-${symbol}${nf.format(-value)}` : `${symbol}${nf.format(value)}`);
        }
        case 'percent': {
            const digits = clampDecimals(decimals, 1);
            const nf = safeNumberFormat(locale, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits });
            return (value) => nf.format(value);
        }
        case 'short': {
            const digits = clampDecimals(decimals, 1);
            const nf = safeNumberFormat(locale, { notation: 'compact', maximumFractionDigits: digits });
            return (value) => nf.format(value);
        }
        case 'number': {
            const digits = clampDecimals(decimals, 2);
            const nf = safeNumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: digits });
            return (value) => nf.format(value);
        }
        default: {
            const nf = safeNumberFormat(locale, { maximumFractionDigits: clampDecimals(decimals, 2) });
            return (value) => nf.format(value);
        }
    }
}

export function getNumberFormatter(spec: FormatSpec): NumberFormatter {
    const key = `${spec.locale}|${spec.format ?? ''}|${spec.decimals ?? ''}|${spec.currencySymbol ?? ''}`;
    const cached = formatterCache.get(key);
    if (cached) return cached;
    if (formatterCache.size >= cacheLimit) formatterCache.clear();
    const formatter = buildFormatter(spec);
    formatterCache.set(key, formatter);
    return formatter;
}

export function chartLocale(p: ChartComponentProps): string {
    return p.locale?.trim() || defaultLocale;
}

export function valueFormatter(p: ChartComponentProps): NumberFormatter {
    return getNumberFormatter({ format: p.valueFormat, decimals: p.valueDecimals, currencySymbol: p.currencySymbol, locale: chartLocale(p) });
}

export function axisFormatter(axis: ChartAxisConfig | undefined, p: ChartComponentProps): NumberFormatter | undefined {
    if (!axis?.format && axis?.decimals === undefined) return undefined;
    return getNumberFormatter({ format: axis.format, decimals: axis.decimals, currencySymbol: axis.currencySymbol, locale: chartLocale(p) });
}
