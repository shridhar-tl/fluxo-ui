import { childShade, defaultOtherColor, paletteColor } from './donut-chart-colors';
import { isFiniteNumber } from './donut-chart-format';
import type { DonutChartColor, DonutChartDatum, DonutChartSliceInfo, DonutChartSort } from './donut-chart-types';

export const otherKey = '__other';

export interface PreparedChild {
    key: string;
    datum: DonutChartDatum;
    index: number;
    value: number;
    missing: boolean;
    color: DonutChartColor;
    shade: number | null;
}

export interface PreparedSlice {
    key: string;
    datum: DonutChartDatum;
    path: number[];
    value: number;
    missing: boolean;
    color: DonutChartColor;
    grouped: DonutChartDatum[] | null;
    children: PreparedChild[];
}

export interface SliceNode {
    key: string;
    ring: number;
    a0: number;
    a1: number;
    color: DonutChartColor;
    shade: number | null;
    missing: boolean;
    parentKey: string | null;
    info: DonutChartSliceInfo;
}

export interface DonutRings {
    total: number;
    rings: SliceNode[][];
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

const sortBy = <T extends { value: number }>(items: T[], sort: DonutChartSort): T[] => {
    if (sort === 'none') return items;
    const direction = sort === 'ascending' ? 1 : -1;
    return items.slice().sort((a, b) => (a.value - b.value) * direction);
};

const prepareChildren = (datum: DonutChartDatum, parentKey: string, parentColor: DonutChartColor, sort: DonutChartSort, used: Set<string>): PreparedChild[] => {
    if (!datum.children?.length) return [];
    const children = datum.children.map((child, index) => {
        const { value, missing } = toValue(child.value);
        return {
            key: uniqueKey(child.key ?? `${parentKey}/${index}`, used),
            datum: child,
            index,
            value,
            missing,
            color: child.color ?? parentColor,
            shade: child.color ? null : childShade(index),
        };
    });
    return sortBy(children, sort);
};

export const prepareDonutData = (
    data: DonutChartDatum[],
    sort: DonutChartSort,
    groupThreshold: number,
    otherLabel: string,
    otherColor: DonutChartColor | undefined,
): PreparedSlice[] => {
    const used = new Set<string>([otherKey]);
    const slices: PreparedSlice[] = data.map((datum, index) => {
        const { value, missing } = toValue(datum.value);
        const key = uniqueKey(datum.key ?? `slice-${index}`, used);
        const color = datum.color ?? paletteColor(index);
        return { key, datum, path: [index], value, missing, color, grouped: null, children: prepareChildren(datum, key, color, sort, used) };
    });
    const grandTotal = slices.reduce((sum, s) => sum + s.value, 0);
    let result = slices;
    if (groupThreshold > 0 && grandTotal > 0) {
        const small = slices.filter((s) => !s.missing && s.value / grandTotal < groupThreshold);
        if (small.length >= 2) {
            const smallKeys = new Set(small.map((s) => s.key));
            const value = small.reduce((sum, s) => sum + s.value, 0);
            const otherDatum: DonutChartDatum = { key: otherKey, label: otherLabel, value };
            result = slices.filter((s) => !smallKeys.has(s.key));
            const sorted = sortBy(result, sort);
            sorted.push({
                key: otherKey,
                datum: otherDatum,
                path: [],
                value,
                missing: false,
                color: otherColor ?? defaultOtherColor,
                grouped: sortBy(small, 'descending').map((s) => s.datum),
                children: [],
            });
            return sorted;
        }
    }
    return sortBy(result, sort);
};

export const buildRings = (slices: PreparedSlice[], hidden: string[], startAngle: number, span: number): DonutRings => {
    const visible = slices.filter((s) => !hidden.includes(s.key));
    const total = visible.reduce((sum, s) => sum + s.value, 0);
    const inner: SliceNode[] = [];
    const outer: SliceNode[] = [];
    if (!(total > 0)) return { total: 0, rings: [inner, outer] };
    let angle = startAngle;
    visible.forEach((s) => {
        const sweep = (s.value / total) * span;
        const a0 = angle;
        const a1 = angle + sweep;
        angle = a1;
        inner.push({
            key: s.key,
            ring: 0,
            a0,
            a1,
            color: s.color,
            shade: null,
            missing: s.missing,
            parentKey: null,
            info: { key: s.key, datum: s.datum, path: s.path, ring: 0, value: s.value, share: s.value / total, parentShare: null, parent: null, grouped: s.grouped },
        });
        if (!s.children.length) return;
        const childSum = s.children.reduce((sum, c) => sum + c.value, 0);
        const scale = childSum > 0 ? sweep / Math.max(s.value, childSum) : 0;
        let childAngle = a0;
        s.children.forEach((c) => {
            const c0 = childAngle;
            const c1 = childAngle + c.value * scale;
            childAngle = c1;
            outer.push({
                key: c.key,
                ring: 1,
                a0: c0,
                a1: c1,
                color: c.color,
                shade: c.shade,
                missing: c.missing,
                parentKey: s.key,
                info: {
                    key: c.key,
                    datum: c.datum,
                    path: [...s.path, c.index],
                    ring: 1,
                    value: c.value,
                    share: c.value / total,
                    parentShare: s.value > 0 ? c.value / s.value : null,
                    parent: s.datum,
                    grouped: null,
                },
            });
        });
    });
    return { total, rings: [inner, outer] };
};
