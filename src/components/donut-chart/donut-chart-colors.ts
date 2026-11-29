import { getCustomToneStyle, resolveToneClass, type ToneStyle } from '../../utils/color-tone';
import type { DonutChartColor } from './donut-chart-types';

export interface ToneProps {
    className: string;
    style: ToneStyle | undefined;
}

export const slicePalette: readonly DonutChartColor[] = ['primary', '#0d9488', '#d97706', '#7c3aed', '#0284c7', '#db2777', '#65a30d', '#dc2626', '#4f46e5', '#0891b2'];

export const paletteColor = (index: number): DonutChartColor => slicePalette[index % slicePalette.length];

export const defaultOtherColor: DonutChartColor = 'secondary';

const shadeSteps = [82, 64, 48, 92, 72, 56];

export const childShade = (index: number): number => shadeSteps[index % shadeSteps.length];

const cacheLimit = 256;
const cache = new Map<string, ToneProps>();

export const toneProps = (color: DonutChartColor): ToneProps => {
    const cached = cache.get(color);
    if (cached) return cached;
    if (cache.size >= cacheLimit) cache.clear();
    const props: ToneProps = { className: resolveToneClass('eui-donut-chart', color), style: getCustomToneStyle(color) };
    cache.set(color, props);
    return props;
};
