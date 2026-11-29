import { getValue, labelFromFieldName, toDisplayText, type Row } from '../../data/value-utils';
import type { ChartAggregation, ChartComponentProps, ChartSeriesConfig, ChartSortOrder } from '../../report-definition-types';

export interface ResolvedSeries {
    key: string;
    label: string;
    valueField: string;
    color?: string;
    config?: ChartSeriesConfig;
    pivotValue?: string;
}

export interface CategoryBucket {
    key: string;
    label: string;
    values: Record<string, number | null>;
    rows: Record<string, Row>;
    total: number;
}

export interface SliceBucket {
    key: string;
    label: string;
    value: number;
    row: Row;
}

export interface ResolvedPoint {
    key: string;
    x: number;
    y: number;
    size: number | null;
    label: string;
    row: Row;
}

export interface ResolvedPointSeries {
    key: string;
    label: string;
    color?: string;
    config?: ChartSeriesConfig;
    points: ResolvedPoint[];
}

function toNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === '') return null;
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : null;
}

function combine(values: number[], kind: ChartAggregation, rowCount: number): number | null {
    if (kind === 'count') return rowCount;
    if (values.length === 0) return null;
    switch (kind) {
        case 'avg':
            return values.reduce((a, b) => a + b, 0) / values.length;
        case 'min':
            return Math.min(...values);
        case 'max':
            return Math.max(...values);
        case 'none':
            return values[values.length - 1];
        case 'sum':
        default:
            return values.reduce((a, b) => a + b, 0);
    }
}

export function paletteColor(p: ChartComponentProps, index: number): string | undefined {
    const colors = (p.colors ?? []).filter((c) => c && c.trim());
    return colors.length > 0 ? colors[index % colors.length] : undefined;
}

export function resolveSeries(rows: Row[], p: ChartComponentProps): ResolvedSeries[] {
    const explicit = (p.series ?? []).filter((s) => (s.valueField || s.yField || '').trim());
    if (explicit.length > 0) {
        return explicit.map((s, i) => ({
            key: `s${i}`,
            label: s.label?.trim() || s.valueField || s.yField || `Series ${i + 1}`,
            valueField: s.valueField || s.yField || '',
            color: s.color || paletteColor(p, i),
            config: s,
        }));
    }
    const valueField = p.yAxisField?.trim();
    if (!valueField) return [];
    const seriesField = p.seriesField?.trim();
    if (seriesField) {
        const seen = new Set<string>();
        const keys: string[] = [];
        for (const row of rows) {
            const key = toDisplayText(getValue(row, seriesField));
            if (key === '' || seen.has(key)) continue;
            seen.add(key);
            keys.push(key);
        }
        return keys.map((k, i) => ({ key: `s${i}`, label: k, valueField, color: paletteColor(p, i), pivotValue: k }));
    }
    return [{ key: 's0', label: labelFromFieldName(valueField), valueField, color: p.color || paletteColor(p, 0) }];
}

function compareLabels(a: string, b: string, locale: string): number {
    return a.localeCompare(b, locale, { numeric: true, sensitivity: 'base' });
}

function sortAndLimit<T extends { label: string }>(items: T[], order: ChartSortOrder | undefined, limit: number | undefined, valueOf: (item: T) => number, locale: string): T[] {
    let result = items;
    switch (order) {
        case 'label-asc':
            result = [...items].sort((a, b) => compareLabels(a.label, b.label, locale));
            break;
        case 'label-desc':
            result = [...items].sort((a, b) => compareLabels(b.label, a.label, locale));
            break;
        case 'value-asc':
            result = [...items].sort((a, b) => valueOf(a) - valueOf(b));
            break;
        case 'value-desc':
            result = [...items].sort((a, b) => valueOf(b) - valueOf(a));
            break;
        default:
            break;
    }
    if (typeof limit === 'number' && Number.isFinite(limit) && limit > 0) result = result.slice(0, Math.floor(limit));
    return result;
}

export function buildCategories(rows: Row[], p: ChartComponentProps, series: ResolvedSeries[], categoryField: string, locale: string): CategoryBucket[] {
    const kind: ChartAggregation = p.aggregation ?? 'sum';
    const seriesField = p.seriesField?.trim();
    const order: Array<{ key: string; label: string; rows: Row[] }> = [];
    if (kind === 'none') {
        rows.forEach((row, i) => order.push({ key: `c${i}`, label: toDisplayText(getValue(row, categoryField)), rows: [row] }));
    } else {
        const index = new Map<string, number>();
        for (const row of rows) {
            const label = toDisplayText(getValue(row, categoryField));
            let at = index.get(label);
            if (at === undefined) {
                at = order.length;
                index.set(label, at);
                order.push({ key: `c${at}`, label, rows: [] });
            }
            order[at].rows.push(row);
        }
    }

    const categories = order.map<CategoryBucket>((group) => {
        const values: Record<string, number | null> = {};
        const drillRows: Record<string, Row> = {};
        let total = 0;
        for (const s of series) {
            const members = s.pivotValue !== undefined && seriesField ? group.rows.filter((r) => toDisplayText(getValue(r, seriesField)) === s.pivotValue) : group.rows;
            const numbers: number[] = [];
            for (const r of members) {
                const n = toNumber(getValue(r, s.valueField));
                if (n !== null) numbers.push(n);
            }
            const value = members.length === 0 ? null : combine(numbers, kind, members.length);
            values[s.key] = value;
            if (value !== null) total += value;
            if (kind === 'none' && members.length === 1) {
                drillRows[s.key] = members[0];
            } else {
                const row: Row = { [categoryField]: group.label, [s.valueField]: value };
                if (s.pivotValue !== undefined && seriesField) row[seriesField] = s.pivotValue;
                drillRows[s.key] = row;
            }
        }
        return { key: group.key, label: group.label, values, rows: drillRows, total };
    });

    return sortAndLimit(categories, p.sortOrder, p.limit, (c) => c.total, locale);
}

export function buildSlices(rows: Row[], p: ChartComponentProps, locale: string): SliceBucket[] {
    const labelField = p.labelField?.trim() ?? '';
    const valueField = p.valueField?.trim() ?? '';
    const kind: ChartAggregation = p.aggregation ?? 'sum';
    const groups: Array<{ label: string; rows: Row[] }> = [];
    if (kind === 'none') {
        for (const row of rows) groups.push({ label: toDisplayText(getValue(row, labelField)), rows: [row] });
    } else {
        const index = new Map<string, number>();
        for (const row of rows) {
            const label = toDisplayText(getValue(row, labelField));
            let at = index.get(label);
            if (at === undefined) {
                at = groups.length;
                index.set(label, at);
                groups.push({ label, rows: [] });
            }
            groups[at].rows.push(row);
        }
    }
    const slices = groups.map<SliceBucket>((group, i) => {
        const numbers: number[] = [];
        for (const r of group.rows) {
            const n = toNumber(getValue(r, valueField));
            if (n !== null) numbers.push(n);
        }
        const value = combine(numbers, kind, group.rows.length) ?? 0;
        const row: Row = kind === 'none' ? group.rows[0] : { [labelField]: group.label, [valueField]: value };
        return { key: `k${i}`, label: group.label, value, row };
    });
    return sortAndLimit(slices, p.sortOrder, p.limit, (s) => s.value, locale);
}

interface PointSeriesSource {
    label: string;
    xField: string;
    yField: string;
    sizeField: string;
    color?: string;
    config?: ChartSeriesConfig;
    rows?: Row[];
}

function splitPointRows(rows: Row[], seriesField: string): Array<{ label: string; rows: Row[] }> {
    const groups = new Map<string, Row[]>();
    for (const row of rows) {
        const key = toDisplayText(getValue(row, seriesField));
        const members = groups.get(key);
        if (members) members.push(row);
        else groups.set(key, [row]);
    }
    return Array.from(groups, ([label, members]) => ({ label, rows: members }));
}

export function buildPointSeries(rows: Row[], p: ChartComponentProps, withSize: boolean): ResolvedPointSeries[] {
    const explicit = (p.series ?? []).filter((s) => (s.yField || s.valueField || '').trim());
    const seriesField = p.seriesField?.trim();
    const yField = p.yAxisField?.trim();
    const configs: PointSeriesSource[] =
        explicit.length > 0
            ? explicit.map((s, i) => ({
                  label: s.label?.trim() || s.yField || s.valueField,
                  xField: s.xField?.trim() || p.xAxisField?.trim() || '',
                  yField: s.yField?.trim() || s.valueField,
                  sizeField: s.radiusField?.trim() || p.radiusField?.trim() || '',
                  color: s.color || paletteColor(p, i),
                  config: s,
              }))
            : yField && seriesField
              ? splitPointRows(rows, seriesField).map((group, i) => ({
                    label: group.label,
                    xField: p.xAxisField?.trim() ?? '',
                    yField,
                    sizeField: p.radiusField?.trim() ?? '',
                    color: paletteColor(p, i),
                    rows: group.rows,
                }))
              : yField
              ? [
                    {
                        label: labelFromFieldName(yField),
                        xField: p.xAxisField?.trim() ?? '',
                        yField,
                        sizeField: p.radiusField?.trim() ?? '',
                        color: p.color || paletteColor(p, 0),
                    },
                ]
              : [];

    return configs.map((c, si) => {
        const points: ResolvedPoint[] = [];
        (c.rows ?? rows).forEach((row, ri) => {
            const x = toNumber(getValue(row, c.xField));
            const y = toNumber(getValue(row, c.yField));
            if (x === null || y === null) return;
            const size = withSize && c.sizeField ? toNumber(getValue(row, c.sizeField)) : null;
            const label = p.labelField?.trim() ? toDisplayText(getValue(row, p.labelField.trim())) : '';
            points.push({ key: `p${si}-${ri}`, x, y, size, label, row });
        });
        return { key: `s${si}`, label: c.label, color: c.color, config: c.config, points };
    });
}
