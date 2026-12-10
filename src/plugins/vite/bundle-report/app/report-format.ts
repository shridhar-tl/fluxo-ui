import type { BundleReportSizeMode, BundleReportSizes } from '../report-types';

const byteUnits = ['B', 'kB', 'MB', 'GB'];

export const sizeOf = (sizes: BundleReportSizes, mode: BundleReportSizeMode): number => sizes[mode];

export const formatBytes = (bytes: number, locale: string): string => {
    let value = bytes;
    let unitIndex = 0;
    while (Math.abs(value) >= 1000 && unitIndex < byteUnits.length - 1) {
        value /= 1000;
        unitIndex += 1;
    }
    const digits = unitIndex === 0 ? 0 : 2;
    return `${value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${byteUnits[unitIndex]}`;
};

export const formatShare = (share: number, locale: string): string =>
    share.toLocaleString(locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const formatDateTime = (iso: string, locale: string): string =>
    new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

export const sizeModeLabels: Record<BundleReportSizeMode, string> = {
    raw: 'Raw',
    gzip: 'Gzip',
    brotli: 'Brotli',
};
