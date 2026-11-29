import { getCustomToneStyle, isToneColor, resolveToneClass, type ToneColor, type ToneStyle } from '../../utils/color-tone';
import type { PolarAreaChartColor } from './polar-area-chart-types';

export interface ToneProps {
    className: string;
    style: ToneStyle | undefined;
}

export const seriesPalette: readonly PolarAreaChartColor[] = ['primary', '#0d9488', '#d97706', '#7c3aed', '#0284c7', '#db2777', '#65a30d', '#dc2626'];

export const paletteColor = (index: number): PolarAreaChartColor => seriesPalette[index % seriesPalette.length];

const cacheLimit = 256;
const cache = new Map<string, ToneProps>();

export const toneProps = (color: PolarAreaChartColor): ToneProps => {
    const cached = cache.get(color);
    if (cached) return cached;
    if (cache.size >= cacheLimit) cache.clear();
    const props: ToneProps = { className: resolveToneClass('eui-polar-area-chart', color), style: getCustomToneStyle(color) };
    cache.set(color, props);
    return props;
};

const toneCss: Record<ToneColor, string> = {
    default: 'var(--eui-text-muted)',
    primary: 'var(--eui-primary)',
    secondary: 'var(--eui-text-muted)',
    success: '#15803d',
    warning: '#b45309',
    danger: '#dc2626',
    info: '#0e7490',
};

export const cssColor = (color: PolarAreaChartColor | undefined): string | undefined => (color === undefined ? undefined : isToneColor(color) ? toneCss[color] : color);
