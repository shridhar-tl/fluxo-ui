import { paletteColor } from './polar-area-chart-colors';
import { isFiniteNumber, type RadialDomain } from './polar-area-chart-format';
import type {
    PolarAreaChartColor,
    PolarAreaChartDatum,
    PolarAreaChartScale,
    PolarAreaChartSeries,
    PolarAreaChartSort,
    PolarAreaChartWedgeInfo,
} from './polar-area-chart-types';

export interface PreparedSegment {
    key: string;
    series: PolarAreaChartSeries | null;
    seriesIndex: number | null;
    value: number;
    missing: boolean;
    color: PolarAreaChartColor;
}

export interface PreparedCategory {
    key: string;
    datum: PolarAreaChartDatum;
    datumIndex: number;
    color: PolarAreaChartColor;
    segments: PreparedSegment[];
}

export interface WedgeNode {
    key: string;
    categoryKey: string;
    position: number;
    stackIndex: number;
    seriesKey: string | null;
    a0: number;
    a1: number;
    t0: number;
    t1: number;
    color: PolarAreaChartColor;
    missing: boolean;
    info: PolarAreaChartWedgeInfo;
}

export interface PolarAreaModel {
    total: number;
    maxTotal: number;
    visible: PreparedCategory[];
    step: number;
}

const toValue = (value: number | null | undefined): { value: number; missing: boolean } =>
    isFiniteNumber(value) && value >= 0 ? { value, missing: false } : { value: 0, missing: true };

const uniqueKey = (base: string, used: Set<string>): string => {
    let key = base;
    let suffix = 1;
    while (used.has(key)) key = `${base}-${suffix++}`;
    used.add(key);
    return key;
};

export const prepareCategories = (data: PolarAreaChartDatum[], series: PolarAreaChartSeries[] | undefined): PreparedCategory[] => {
    const used = new Set<string>();
    const stacked = Boolean(series && series.length);
    return data.map((datum, datumIndex) => {
        const key = uniqueKey(datum.key ?? `item-${datumIndex}`, used);
        const color = datum.color ?? paletteColor(datumIndex);
        const segments: PreparedSegment[] =
            stacked && series
                ? series.map((s, seriesIndex) => {
                      const { value, missing } = toValue(datum.values?.[s.key]);
                      return { key: `${key}::${s.key}`, series: s, seriesIndex, value, missing, color: s.color ?? paletteColor(seriesIndex) };
                  })
                : [{ key, series: null, seriesIndex: null, ...toValue(datum.value), color }];
        return { key, datum, datumIndex, color, segments };
    });
};

const categoryTotal = (category: PreparedCategory, hidden: string[], stacked: boolean): number =>
    category.segments.reduce((sum, segment) => (stacked && segment.series && hidden.includes(segment.series.key) ? sum : sum + segment.value), 0);

export const scaleRatio = (domain: RadialDomain, scale: PolarAreaChartScale, value: number): number => {
    const linear = Math.min(1, Math.max(0, (value - domain.min) / (domain.max - domain.min || 1)));
    return scale === 'sqrt' ? Math.sqrt(linear) : linear;
};

export const buildModel = (
    categories: PreparedCategory[],
    hidden: string[],
    stacked: boolean,
    sort: PolarAreaChartSort,
    span: number,
): PolarAreaModel => {
    let visible = stacked ? categories : categories.filter((c) => !hidden.includes(c.key));
    if (sort !== 'none') {
        const direction = sort === 'ascending' ? 1 : -1;
        visible = visible.slice().sort((a, b) => (categoryTotal(a, hidden, stacked) - categoryTotal(b, hidden, stacked)) * direction);
    }
    const totals = visible.map((c) => categoryTotal(c, hidden, stacked));
    const total = totals.reduce((sum, value) => sum + value, 0);
    const maxTotal = totals.reduce((m, value) => Math.max(m, value), 0);
    const step = visible.length ? span / visible.length : span;
    return { total, maxTotal, visible, step };
};

export const buildNodes = (
    visible: PreparedCategory[],
    hidden: string[],
    stacked: boolean,
    startAngle: number,
    step: number,
    total: number,
    ratio: (value: number) => number,
): WedgeNode[] => {
    const nodes: WedgeNode[] = [];
    visible.forEach((category, position) => {
        const a0 = startAngle + position * step;
        const a1 = a0 + step;
        const segments = stacked ? category.segments.filter((s) => !(s.series && hidden.includes(s.series.key))) : category.segments;
        const categorySum = segments.reduce((sum, s) => sum + s.value, 0);
        let cumulative = 0;
        segments.forEach((segment, stackIndex) => {
            const from = cumulative;
            cumulative += segment.value;
            nodes.push({
                key: segment.key,
                categoryKey: category.key,
                position,
                stackIndex,
                seriesKey: segment.series?.key ?? null,
                a0,
                a1,
                t0: ratio(from),
                t1: ratio(cumulative),
                color: segment.color,
                missing: segment.missing,
                info: {
                    key: segment.key,
                    categoryKey: category.key,
                    datum: category.datum,
                    datumIndex: category.datumIndex,
                    series: segment.series,
                    value: segment.value,
                    total: categorySum,
                    share: total > 0 ? segment.value / total : 0,
                },
            });
        });
    });
    return nodes;
};
