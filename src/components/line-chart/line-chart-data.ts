import { isFiniteNumber } from './line-chart-scale';
import type {
    LineChartDatum,
    LineChartMode,
    LineChartResolvedXAxisType,
    LineChartSeries,
    LineChartX,
    LineChartXAxisType,
    LineChartYScale,
} from './line-chart-types';

export interface PreparedSeries {
    series: LineChartSeries;
    index: number;
    values: Float64Array;
}

export interface PreparedData {
    xType: LineChartResolvedXAxisType;
    order: Int32Array;
    xs: Float64Array;
    series: PreparedSeries[];
    minGap: number;
    categoryLookup: Map<string, number>;
}

export interface PlottedSeries {
    prepared: PreparedSeries;
    position: number;
    secondary: boolean;
    upper: Float64Array;
    lower: Float64Array | null;
    shares: Float64Array | null;
    groupKey: string;
}

export const resolveXAxisType = (data: LineChartDatum[], requested: LineChartXAxisType): LineChartResolvedXAxisType => {
    if (requested !== 'auto') return requested;
    if (!data.length) return 'category';
    if (data.every((datum) => datum.x instanceof Date)) return 'time';
    if (data.every((datum) => isFiniteNumber(datum.x))) return 'linear';
    return 'category';
};

export const toNumericX = (x: LineChartX, type: LineChartResolvedXAxisType): number => {
    if (x instanceof Date) return x.getTime();
    if (typeof x === 'number') return x;
    if (type === 'time') return Date.parse(x);
    if (type === 'linear') return x.trim() === '' ? Number.NaN : Number(x);
    return Number.NaN;
};

export const sanitizeValue = (value: number | null | undefined, scale: LineChartYScale): number => {
    if (!isFiniteNumber(value)) return Number.NaN;
    if (scale === 'log' && value <= 0) return Number.NaN;
    return value;
};

export const prepareData = (
    data: LineChartDatum[],
    series: LineChartSeries[],
    xType: LineChartResolvedXAxisType,
    scale: LineChartYScale,
): PreparedData => {
    const kept: number[] = [];
    const raw: number[] = [];
    data.forEach((datum, index) => {
        const value = xType === 'category' ? index : toNumericX(datum.x, xType);
        if (!Number.isFinite(value)) return;
        kept.push(index);
        raw.push(value);
    });
    let sorted = true;
    for (let i = 1; i < raw.length; i++) {
        if (raw[i] < raw[i - 1]) {
            sorted = false;
            break;
        }
    }
    const positions = kept.map((_, i) => i);
    if (!sorted) positions.sort((a, b) => raw[a] - raw[b] || a - b);
    const count = positions.length;
    const order = new Int32Array(count);
    const xs = new Float64Array(count);
    positions.forEach((p, i) => {
        order[i] = kept[p];
        xs[i] = raw[p];
    });
    let minGap = Number.POSITIVE_INFINITY;
    for (let i = 1; i < count; i++) {
        const gap = xs[i] - xs[i - 1];
        if (gap > 0 && gap < minGap) minGap = gap;
    }
    const prepared = series.map((s, index) => {
        const values = new Float64Array(count);
        for (let i = 0; i < count; i++) values[i] = sanitizeValue(data[order[i]].values[s.key], scale);
        return { series: s, index, values };
    });
    const categoryLookup = new Map<string, number>();
    if (xType === 'category') {
        data.forEach((datum, index) => {
            const key = String(datum.x);
            if (!categoryLookup.has(key)) categoryLookup.set(key, index);
            if (datum.label !== undefined && !categoryLookup.has(datum.label)) categoryLookup.set(datum.label, index);
        });
    }
    return { xType, order, xs, series: prepared, minGap, categoryLookup };
};

export const resolveXValue = (x: LineChartX, prepared: PreparedData): number => {
    if (prepared.xType !== 'category') return toNumericX(x, prepared.xType);
    if (typeof x === 'number') return x;
    return prepared.categoryLookup.get(String(x)) ?? Number.NaN;
};

export const usesSecondaryAxis = (series: LineChartSeries[]): boolean =>
    series.some((s) => s.axis === 'secondary') && series.some((s) => s.axis !== 'secondary');

export const plotSeries = (prepared: PreparedData, visible: PreparedSeries[], mode: LineChartMode): PlottedSeries[] => {
    const secondaryEnabled = usesSecondaryAxis(visible.map((p) => p.series));
    const count = prepared.xs.length;
    const plotted: PlottedSeries[] = visible.map((p, position) => {
        const secondary = secondaryEnabled && p.series.axis === 'secondary';
        return {
            prepared: p,
            position,
            secondary,
            upper: p.values,
            lower: null,
            shares: null,
            groupKey: `${secondary ? 's' : 'p'}|${p.series.stack ?? ''}`,
        };
    });
    if (mode === 'normal') return plotted;
    const groups = new Map<string, PlottedSeries[]>();
    plotted.forEach((s) => {
        const group = groups.get(s.groupKey);
        if (group) group.push(s);
        else groups.set(s.groupKey, [s]);
    });
    groups.forEach((members) => {
        const uppers = members.map(() => new Float64Array(count));
        const lowers = members.map(() => new Float64Array(count));
        const shares = members.map(() => new Float64Array(count));
        for (let i = 0; i < count; i++) {
            let sum = 0;
            members.forEach((s) => {
                const v = s.prepared.values[i];
                if (!Number.isNaN(v)) sum += Math.abs(v);
            });
            let pos = 0;
            let neg = 0;
            members.forEach((s, m) => {
                const raw = s.prepared.values[i];
                const v = Number.isNaN(raw) ? 0 : mode === 'percent' ? (sum > 0 ? (raw / sum) * 100 : 0) : raw;
                shares[m][i] = Number.isNaN(raw) || sum === 0 ? Number.NaN : raw / sum;
                if (v >= 0) {
                    lowers[m][i] = pos;
                    pos += v;
                    uppers[m][i] = pos;
                } else {
                    lowers[m][i] = neg;
                    neg += v;
                    uppers[m][i] = neg;
                }
            });
        }
        members.forEach((s, m) => {
            s.upper = uppers[m];
            s.lower = lowers[m];
            s.shares = shares[m];
        });
    });
    return plotted;
};
