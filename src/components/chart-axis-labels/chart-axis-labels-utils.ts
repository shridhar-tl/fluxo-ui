import type { ChartAxisImageInput, ChartAxisImageResolved, ChartAxisImageShape } from './chart-axis-labels-types';

export const defaultAxisImageSize = 32;
export const minAxisImageSize = 12;
export const axisImageGap = 4;

export const resolveAxisImage = (
    source: string | ChartAxisImageInput | null | undefined,
    label: string,
    shape: ChartAxisImageShape,
): ChartAxisImageResolved | null => {
    if (source === null || source === undefined) return null;
    if (typeof source === 'string') return source ? { src: source, name: label, shape } : { name: label, shape };
    return { src: source.src || undefined, alt: source.alt, name: source.name ?? label, shape: source.shape ?? shape };
};

export const fitAxisImageSize = (requested: number, along: number, across: number): number => {
    const size = Math.min(Math.max(minAxisImageSize, requested), along - axisImageGap, across - axisImageGap);
    return Math.max(minAxisImageSize, Math.floor(size));
};

export const axisImageStride = (imageSize: number, spacing: number): number =>
    spacing > 0 ? Math.max(1, Math.ceil((imageSize + axisImageGap) / spacing)) : 1;
