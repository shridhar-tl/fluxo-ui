import { paletteColor } from './scatter-chart-colors';
import { isFiniteNumber } from './scatter-chart-scale';
import type {
    ScatterChartColor,
    ScatterChartLineStyle,
    ScatterChartMarkerShape,
    ScatterChartPointInfo,
    ScatterChartScale,
    ScatterChartSeries,
    ScatterChartSizeScale,
    ScatterChartTrendInfo,
    ScatterChartTrendline,
} from './scatter-chart-types';

export interface PreparedPoint {
    id: string;
    x: number;
    y: number;
    size: number | null;
    color: ScatterChartColor;
    info: ScatterChartPointInfo;
}

export interface SeriesDefaults {
    marker: ScatterChartMarkerShape;
    markerSize: number;
    fillOpacity: number;
    showLine: boolean;
    lineStyle: ScatterChartLineStyle;
    trendline: ScatterChartTrendline;
    valueLabels: boolean;
    xScale: ScatterChartScale;
    yScale: ScatterChartScale;
}

export interface PreparedSeries {
    key: string;
    series: ScatterChartSeries;
    seriesIndex: number;
    color: ScatterChartColor;
    marker: ScatterChartMarkerShape;
    markerSize: number;
    fillOpacity: number;
    showLine: boolean;
    lineStyle: ScatterChartLineStyle;
    trendline: ScatterChartTrendline;
    valueLabels: boolean;
    points: PreparedPoint[];
    order: number[];
    trend: ScatterChartTrendInfo | null;
}

export interface SizeScale {
    active: boolean;
    min: number;
    max: number;
    radius: (value: number | null, fallback: number) => number;
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

const usable = (value: number | null | undefined, scale: ScatterChartScale): value is number => isFiniteNumber(value) && (scale === 'linear' || value > 0);

const regression = (series: ScatterChartSeries, points: PreparedPoint[]): ScatterChartTrendInfo | null => {
    const n = points.length;
    if (n < 2) return null;
    let sx = 0;
    let sy = 0;
    points.forEach((p) => {
        sx += p.x;
        sy += p.y;
    });
    const mx = sx / n;
    const my = sy / n;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    points.forEach((p) => {
        const dx = p.x - mx;
        const dy = p.y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    });
    if (sxx === 0) return null;
    const slope = sxy / sxx;
    const intercept = my - slope * mx;
    const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
    return { series, slope, intercept, r2 };
};

export const prepareSeries = (series: ScatterChartSeries[], hidden: string[], defaults: SeriesDefaults): PreparedSeries[] =>
    series.flatMap((s, seriesIndex) => {
        if (hidden.includes(s.key)) return [];
        const color = s.color ?? paletteColor(seriesIndex);
        const points: PreparedPoint[] = [];
        const used = new Set<string>();
        s.data.forEach((point, pointIndex) => {
            if (!usable(point.x, defaults.xScale) || !usable(point.y, defaults.yScale)) return;
            const size = isFiniteNumber(point.size) ? Math.max(0, point.size) : null;
            let id = `${s.key}::${point.key ?? pointIndex}`;
            if (used.has(id)) id = `${id}#${pointIndex}`;
            used.add(id);
            points.push({
                id,
                x: point.x,
                y: point.y,
                size,
                color: point.color ?? color,
                info: { point, pointIndex, series: s, seriesIndex, x: point.x, y: point.y, size },
            });
        });
        const order = points.map((_, i) => i).sort((a, b) => points[a].x - points[b].x || points[a].y - points[b].y);
        const trendline = s.trendline ?? defaults.trendline;
        return [
            {
                key: s.key,
                series: s,
                seriesIndex,
                color,
                marker: s.marker ?? defaults.marker,
                markerSize: Math.max(1, s.markerSize ?? defaults.markerSize),
                fillOpacity: clamp(s.fillOpacity ?? defaults.fillOpacity, 0, 1),
                showLine: s.showLine ?? defaults.showLine,
                lineStyle: s.lineStyle ?? defaults.lineStyle,
                trendline,
                valueLabels: s.valueLabels ?? defaults.valueLabels,
                points,
                order,
                trend: trendline === 'linear' ? regression(s, points) : null,
            },
        ];
    });

export const createSizeScale = (
    series: ScatterChartSeries[],
    xScale: ScatterChartScale,
    yScale: ScatterChartScale,
    range: [number, number],
    mode: ScatterChartSizeScale,
    sizeMin?: number,
    sizeMax?: number,
): SizeScale => {
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    series.forEach((s) =>
        s.data.forEach((p) => {
            if (!isFiniteNumber(p.size) || !usable(p.x, xScale) || !usable(p.y, yScale)) return;
            const size = Math.max(0, p.size);
            lo = Math.min(lo, size);
            hi = Math.max(hi, size);
        }),
    );
    const active = hi >= lo;
    const min = isFiniteNumber(sizeMin) ? sizeMin : 0;
    const max = isFiniteNumber(sizeMax) ? sizeMax : active ? hi : 1;
    const rMin = Math.max(0.5, Math.min(range[0], range[1]));
    const rMax = Math.max(rMin, Math.max(range[0], range[1]));
    const span = max - min;
    const radius = (value: number | null, fallback: number) => {
        if (value === null) return fallback;
        const t = span > 0 ? clamp((value - min) / span, 0, 1) : 1;
        return mode === 'radius' ? rMin + (rMax - rMin) * t : Math.sqrt(rMin * rMin + (rMax * rMax - rMin * rMin) * t);
    };
    return { active, min, max, radius };
};
