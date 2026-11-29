import type { PreparedPoint, PreparedSeries, SizeScale } from './scatter-chart-data';
import { polylinePath, type Point } from './scatter-chart-paths';
import {
    computeValueDomain,
    createValueScale,
    estimateTextWidth,
    isFiniteNumber,
    labelStride,
    linearTicks,
    truncateText,
    type ValueDomain,
    type ValueExtent,
} from './scatter-chart-scale';
import type {
    ScatterChartColor,
    ScatterChartLineStyle,
    ScatterChartMarkerShape,
    ScatterChartReferenceBand,
    ScatterChartReferenceLine,
    ScatterChartScale,
    ScatterChartViewport,
} from './scatter-chart-types';

export interface PlotArea {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export interface TickShape {
    value: number;
    position: number;
    label: string;
    showLabel: boolean;
}

export interface PointShape {
    id: string;
    seriesPos: number;
    index: number;
    x: number;
    y: number;
    r: number;
    color: ScatterChartColor;
    inside: boolean;
}

export interface TrendShape {
    path: string;
    label: { x: number; y: number; text: string } | null;
}

export interface SeriesShape {
    id: string;
    key: string;
    position: number;
    color: ScatterChartColor;
    marker: ScatterChartMarkerShape;
    fillOpacity: number;
    lineStyle: ScatterChartLineStyle;
    line: string;
    points: PointShape[];
    drawOrder: number[];
    nav: number[];
    trend: TrendShape | null;
}

export interface ValueLabelShape {
    id: string;
    x: number;
    y: number;
    text: string;
    seriesKey: string;
}

export interface ReferenceShape {
    id: string;
    position: number;
    label?: string;
    color?: ScatterChartColor;
    lineStyle: ScatterChartLineStyle;
}

export interface BandShape {
    id: string;
    start: number;
    end: number;
    label?: string;
    color?: ScatterChartColor;
}

export interface AxisTitleShape {
    text: string;
    x: number;
    y: number;
    rotate: boolean;
}

export interface AxisRange {
    min: number;
    max: number;
    log: boolean;
}

export interface ScatterChartLayout {
    width: number;
    height: number;
    plot: PlotArea;
    xDomain: ValueDomain;
    yDomain: ValueDomain;
    fullX: AxisRange;
    fullY: AxisRange;
    xTicks: TickShape[];
    yTicks: TickShape[];
    xLabelOffset: number;
    zeroX: number | null;
    zeroY: number | null;
    series: SeriesShape[];
    labels: ValueLabelShape[];
    references: ReferenceShape[];
    bands: BandShape[];
    xReferences: ReferenceShape[];
    xBands: BandShape[];
    yTitle: AxisTitleShape | null;
    xTitle: AxisTitleShape | null;
    xToPixel: (value: number) => number;
    yToPixel: (value: number) => number;
    pixelToX: (px: number) => number;
    pixelToY: (py: number) => number;
}

export interface ScatterChartLayoutInput {
    prepared: PreparedSeries[];
    sizeScale: SizeScale;
    width: number;
    height: number;
    xScale: ScatterChartScale;
    yScale: ScatterChartScale;
    xMin?: number;
    xMax?: number;
    yMin?: number;
    yMax?: number;
    xIncludeZero: boolean;
    yIncludeZero: boolean;
    xTickCount?: number;
    yTickCount?: number;
    viewport: ScatterChartViewport | null;
    showXAxis: boolean;
    showYAxis: boolean;
    axisFontSize: number;
    valueFontSize: number;
    xAxisLabel?: string;
    yAxisLabel?: string;
    referenceLines: ScatterChartReferenceLine[];
    referenceBands: ScatterChartReferenceBand[];
    xReferenceLines: ScatterChartReferenceLine[];
    xReferenceBands: ScatterChartReferenceBand[];
    formatXTick: (value: number) => string;
    formatYTick: (value: number) => string;
    formatLabel: (point: PreparedPoint) => string;
    formatTrend: (r2: number) => string;
}

export const defaultAxisFontSize = 11;
export const defaultValueFontSize = 10;
const edgePad = 10;
const hiddenAxisSize = 6;
const axisTitleSpace = 18;
const xReferenceLabelSpace = 16;
const labelCap = 110;
const labelLimit = 600;
const labelGap = 2;
const trendSamples = 48;
const insideTolerance = 0.5;
const axisRowSize = (font: number) => Math.max(16, Math.round(font + 13));

interface Box {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

const emptyExtent = (): ValueExtent => ({ min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY });

const grow = (extent: ValueExtent, value: number, scale: ScatterChartScale) => {
    if (!isFiniteNumber(value) || (scale === 'log' && value <= 0)) return;
    if (value < extent.min) extent.min = value;
    if (value > extent.max) extent.max = value;
};

const finalExtent = (extent: ValueExtent, scale: ScatterChartScale): ValueExtent =>
    extent.min <= extent.max ? extent : scale === 'log' ? { min: 1, max: 10 } : { min: 0, max: 0 };

const padExtent = (extent: ValueExtent, scale: ScatterChartScale, pixels: number, available: number, padMin: boolean, padMax: boolean): ValueExtent => {
    if (pixels <= 0 || available <= pixels * 2 || extent.max <= extent.min) return extent;
    const ratio = pixels / (available - pixels * 2);
    if (scale === 'log') {
        const lo = Math.log10(extent.min);
        const hi = Math.log10(extent.max);
        const pad = (hi - lo) * ratio;
        return { min: padMin ? 10 ** (lo - pad) : extent.min, max: padMax ? 10 ** (hi + pad) : extent.max };
    }
    const pad = (extent.max - extent.min) * ratio;
    const min = padMin ? extent.min - pad : extent.min;
    const max = padMax ? extent.max + pad : extent.max;
    return { min: extent.min >= 0 ? Math.max(0, min) : min, max: extent.max <= 0 ? Math.min(0, max) : max };
};

const viewportDomain = (from: number, to: number, count: number, log: boolean): ValueDomain => {
    const min = Math.min(from, to);
    const max = Math.max(from, to);
    if (!log) return { min, max, ticks: linearTicks(min, max, count), log: false };
    const domain = computeValueDomain({ min, max }, count, 'log', false, min, max);
    return { ...domain, ticks: domain.ticks.filter((t) => t >= min * (1 - 1e-9) && t <= max * (1 + 1e-9)) };
};

const tightDomain = (
    extent: ValueExtent,
    target: number,
    scale: ScatterChartScale,
    includeZero: boolean,
    min: number | undefined,
    max: number | undefined,
    flexible: boolean,
): ValueDomain => {
    const first = computeValueDomain(extent, target, scale, includeZero, min, max);
    if (!flexible || scale === 'log' || (isFiniteNumber(min) && isFiniteNumber(max))) return first;
    return [target + 1, target + 2].reduce((best, count) => {
        const next = computeValueDomain(extent, count, scale, includeZero, min, max);
        return next.max - next.min < best.max - best.min && next.ticks.length <= target + 4 ? next : best;
    }, first);
};

const invertScale = (domain: ValueDomain, start: number, end: number) => {
    const span = end - start || 1;
    if (domain.log) {
        const lo = Math.log10(domain.min);
        const hi = Math.log10(domain.max);
        return (px: number) => 10 ** (lo + ((px - start) / span) * (hi - lo));
    }
    return (px: number) => domain.min + ((px - start) / span) * (domain.max - domain.min);
};

const buildTicks = (domain: ValueDomain, scale: (v: number) => number, format: (v: number) => string, size: (label: string) => number, gap: number): TickShape[] => {
    const raw = domain.ticks.map((value) => ({ value, position: scale(value), label: format(value) }));
    if (raw.length < 2) return raw.map((tick) => ({ ...tick, showLabel: true }));
    const spacing = Math.abs(raw[1].position - raw[0].position);
    const widest = raw.reduce((acc, tick) => Math.max(acc, size(tick.label)), 0);
    const stride = labelStride(widest, spacing, gap);
    return raw.map((tick, i) => ({ ...tick, showLabel: i % stride === 0 }));
};

const widestLabel = (domain: ValueDomain, format: (v: number) => string, font: number) =>
    domain.ticks.reduce((acc, t) => Math.max(acc, estimateTextWidth(format(t), font)), 0);

const trendShape = (
    s: PreparedSeries,
    x: ValueDomain,
    xToPixel: (v: number) => number,
    yToPixel: (v: number) => number,
    plot: PlotArea,
    yLog: boolean,
    font: number,
    formatTrend: (r2: number) => string,
): TrendShape | null => {
    const trend = s.trend;
    if (!trend) return null;
    const samples = trendSamples;
    const points: Point[] = [];
    for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const value = x.log ? 10 ** (Math.log10(x.min) + (Math.log10(x.max) - Math.log10(x.min)) * t) : x.min + (x.max - x.min) * t;
        const y = trend.slope * value + trend.intercept;
        if (yLog && y <= 0) continue;
        points.push({ x: xToPixel(value), y: yToPixel(y) });
    }
    if (points.length < 2) return null;
    const text = formatTrend(trend.r2);
    const end = [...points].reverse().find((p) => p.y >= plot.top + font && p.y <= plot.bottom - 4 && p.x <= plot.right);
    const label = end && text ? { x: Math.min(end.x, plot.right) - 4, y: end.y - 6, text } : null;
    return { path: polylinePath(points), label };
};

const separateTrendLabels = (labels: Array<{ x: number; y: number; text: string }>, font: number, top: number, bottom: number) => {
    const step = font + 3;
    const boxes = labels.map((label) => ({ label, x0: label.x - estimateTextWidth(label.text, font), x1: label.x }));
    boxes.sort((a, b) => a.label.y - b.label.y);
    const placed: typeof boxes = [];
    boxes.forEach((box) => {
        placed.forEach((other) => {
            if (box.x0 < other.x1 && other.x0 < box.x1 && box.label.y - other.label.y < step) box.label.y = other.label.y + step;
        });
        placed.push(box);
    });
    const overflow = placed.reduce((acc, box) => Math.max(acc, box.label.y - bottom), 0);
    if (overflow > 0) placed.forEach((box) => (box.label.y = Math.max(top, box.label.y - overflow)));
};

export const buildScatterChartLayout = (input: ScatterChartLayoutInput): ScatterChartLayout => {
    const { prepared, sizeScale, width, height } = input;
    const font = input.axisFontSize;
    const valueFont = input.valueFontSize;
    const xExtent = emptyExtent();
    const yExtent = emptyExtent();
    let maxRadius = 0;
    prepared.forEach((s) =>
        s.points.forEach((p) => {
            grow(xExtent, p.x, input.xScale);
            grow(yExtent, p.y, input.yScale);
            maxRadius = Math.max(maxRadius, sizeScale.radius(p.size, s.markerSize));
        }),
    );
    input.referenceLines.forEach((line) => grow(yExtent, line.value, input.yScale));
    input.referenceBands.forEach((band) => {
        grow(yExtent, band.from, input.yScale);
        grow(yExtent, band.to, input.yScale);
    });
    input.xReferenceLines.forEach((line) => grow(xExtent, line.value, input.xScale));
    input.xReferenceBands.forEach((band) => {
        grow(xExtent, band.from, input.xScale);
        grow(xExtent, band.to, input.xScale);
    });

    const anyValueLabels = prepared.some((s) => s.valueLabels && s.points.length > 0);
    const anyTrendLabel = prepared.some((s) => s.trend);
    const xRefLabels = input.xReferenceLines.some((line) => Boolean(line.label)) || input.xReferenceBands.some((band) => Boolean(band.label));
    const yTitleSpace = input.yAxisLabel ? axisTitleSpace : 0;
    const xTitleSpace = input.xAxisLabel ? axisTitleSpace : 0;
    const top = edgePad + (anyValueLabels || anyTrendLabel ? 4 : 0) + (xRefLabels ? xReferenceLabelSpace : 0);
    const xAxisSpace = input.showXAxis ? axisRowSize(font) : hiddenAxisSize;
    const bottom = Math.max(top + 1, height - xAxisSpace - xTitleSpace);
    const plotHeight = bottom - top;
    const roughLeft = (input.showYAxis ? 44 : edgePad) + yTitleSpace;
    const roughWidth = Math.max(1, width - roughLeft - 16);
    const pad = maxRadius + 2;

    const xBase = finalExtent(xExtent, input.xScale);
    const yBase = finalExtent(yExtent, input.yScale);
    const xPadded = padExtent(xBase, input.xScale, pad, roughWidth, !isFiniteNumber(input.xMin), !isFiniteNumber(input.xMax));
    const yPadded = padExtent(yBase, input.yScale, pad, plotHeight, !isFiniteNumber(input.yMin), !isFiniteNumber(input.yMax));
    const xTarget = input.xTickCount ?? Math.max(2, Math.min(12, Math.round(roughWidth / 90)));
    const yTarget = input.yTickCount ?? Math.min(10, Math.max(2, Math.round(plotHeight / 44)));
    const fullXDomain = tightDomain(xPadded, xTarget, input.xScale, input.xIncludeZero, input.xMin, input.xMax, input.xTickCount === undefined);
    const fullYDomain = tightDomain(yPadded, yTarget, input.yScale, input.yIncludeZero, input.yMin, input.yMax, input.yTickCount === undefined);
    const vp = input.viewport;
    const usableViewport =
        vp &&
        [vp.xMin, vp.xMax, vp.yMin, vp.yMax].every(isFiniteNumber) &&
        vp.xMax !== vp.xMin &&
        vp.yMax !== vp.yMin &&
        (!fullXDomain.log || (vp.xMin > 0 && vp.xMax > 0)) &&
        (!fullYDomain.log || (vp.yMin > 0 && vp.yMax > 0));
    const xDomain = usableViewport ? viewportDomain(vp.xMin, vp.xMax, xTarget, fullXDomain.log) : fullXDomain;
    const yDomain = usableViewport ? viewportDomain(vp.yMin, vp.yMax, yTarget, fullYDomain.log) : fullYDomain;

    const tickWidth = input.showYAxis ? widestLabel(yDomain, input.formatYTick, font) : 0;
    const left = (input.showYAxis ? Math.min(Math.max(28, tickWidth + 12), Math.max(28, width * 0.35)) : edgePad) + yTitleSpace;
    const lastX = input.showXAxis && xDomain.ticks.length ? estimateTextWidth(input.formatXTick(xDomain.ticks[xDomain.ticks.length - 1]), font) / 2 : 0;
    const right = Math.max(left + 1, width - Math.max(14, lastX + 4));
    const plot: PlotArea = { left, top, right, bottom };

    const xToPixel = createValueScale(xDomain, plot.left, plot.right);
    const yToPixel = createValueScale(yDomain, plot.bottom, plot.top);
    const pixelToX = invertScale(xDomain, plot.left, plot.right);
    const pixelToY = invertScale(yDomain, plot.bottom, plot.top);

    const xTicks = input.showXAxis
        ? buildTicks(xDomain, xToPixel, input.formatXTick, (label) => Math.min(labelCap, estimateTextWidth(label, font)), 10).map((tick) => ({
              ...tick,
              label: truncateText(tick.label, labelCap, font),
          }))
        : buildTicks(xDomain, xToPixel, input.formatXTick, () => 0, 0).map((tick) => ({ ...tick, showLabel: false }));
    const yTicks = buildTicks(yDomain, yToPixel, input.formatYTick, () => font + 2, 4).map((tick) => (input.showYAxis ? tick : { ...tick, showLabel: false }));

    const placed: Box[] = [];
    const labels: ValueLabelShape[] = [];
    const series: SeriesShape[] = prepared.map((s, position) => {
        const points: PointShape[] = s.points.map((p, index) => {
            const x = xToPixel(p.x);
            const y = yToPixel(p.y);
            const r = sizeScale.radius(p.size, s.markerSize);
            const inside = x >= plot.left - insideTolerance && x <= plot.right + insideTolerance && y >= plot.top - insideTolerance && y <= plot.bottom + insideTolerance;
            return { id: p.id, seriesPos: position, index, x, y, r, color: p.color, inside };
        });
        const drawOrder = points
            .map((_, i) => i)
            .filter((i) => {
                const p = points[i];
                return p.x + p.r >= plot.left && p.x - p.r <= plot.right && p.y + p.r >= plot.top && p.y - p.r <= plot.bottom;
            })
            .sort((a, b) => points[b].r - points[a].r || a - b);
        const nav = s.order.filter((i) => points[i].inside);
        const line = s.showLine && points.length > 1 ? polylinePath(points.map((p) => ({ x: p.x, y: p.y }))) : '';
        return {
            id: `${s.key}-${s.seriesIndex}`,
            key: s.key,
            position,
            color: s.color,
            marker: s.marker,
            fillOpacity: s.fillOpacity,
            lineStyle: s.lineStyle,
            line,
            points,
            drawOrder,
            nav,
            trend: trendShape(s, xDomain, xToPixel, yToPixel, plot, yDomain.log, valueFont, input.formatTrend),
        };
    });

    separateTrendLabels(
        series.flatMap((shape) => (shape.trend?.label ? [shape.trend.label] : [])),
        valueFont,
        plot.top + valueFont,
        plot.bottom - 4,
    );

    series.forEach((shape, position) => {
        const s = prepared[position];
        if (!s.valueLabels) return;
        shape.nav.forEach((i) => {
            if (labels.length >= labelLimit) return;
            const point = shape.points[i];
            const text = input.formatLabel(s.points[i]);
            if (!text) return;
            const w = estimateTextWidth(text, valueFont);
            const y = point.y - point.r - 4;
            const box: Box = { x0: point.x - w / 2 - labelGap, x1: point.x + w / 2 + labelGap, y0: y - valueFont, y1: y + 2 };
            if (box.y0 < 0 || box.x0 < 0 || box.x1 > width) return;
            if (placed.some((other) => overlaps(box, other))) return;
            placed.push(box);
            labels.push({ id: `${shape.id}-${point.id}`, x: point.x, y, text, seriesKey: shape.key });
        });
    });

    const inY = (value: number) => value >= yDomain.min && value <= yDomain.max;
    const inX = (value: number) => value >= xDomain.min && value <= xDomain.max;
    const refs = (lines: ScatterChartReferenceLine[], within: (v: number) => boolean, scale: (v: number) => number, prefix: string): ReferenceShape[] =>
        lines
            .map((line, i) => ({ line, i }))
            .filter(({ line }) => isFiniteNumber(line.value) && within(line.value))
            .map(({ line, i }) => ({ id: `${prefix}${i}`, position: scale(line.value), label: line.label, color: line.color, lineStyle: line.lineStyle ?? 'dashed' }));
    const bandList = (items: ScatterChartReferenceBand[], scale: (v: number) => number, lo: number, hi: number, log: boolean, prefix: string): BandShape[] =>
        items
            .map((item, i) => ({ item, i }))
            .filter(({ item }) => isFiniteNumber(item.from) && isFiniteNumber(item.to))
            .map(({ item, i }) => {
                const clampPx = (value: number) => (log && value <= 0 ? lo : Math.max(Math.min(lo, hi), Math.min(Math.max(lo, hi), scale(value))));
                const a = clampPx(item.from);
                const b = clampPx(item.to);
                return { id: `${prefix}${i}`, start: Math.min(a, b), end: Math.max(a, b), label: item.label, color: item.color };
            })
            .filter((item) => item.end - item.start >= 0.5);

    const middleX = (plot.left + plot.right) / 2;
    const middleY = (plot.top + plot.bottom) / 2;
    const zeroX = !xDomain.log && xDomain.min < 0 && xDomain.max > 0 ? xToPixel(0) : null;
    const zeroY = !yDomain.log && yDomain.min < 0 && yDomain.max > 0 ? yToPixel(0) : null;

    return {
        width,
        height,
        plot,
        xDomain,
        yDomain,
        fullX: { min: fullXDomain.min, max: fullXDomain.max, log: fullXDomain.log },
        fullY: { min: fullYDomain.min, max: fullYDomain.max, log: fullYDomain.log },
        xTicks: xTicks.filter((tick) => tick.position >= plot.left - 0.5 && tick.position <= plot.right + 0.5),
        yTicks: yTicks.filter((tick) => tick.position >= plot.top - 0.5 && tick.position <= plot.bottom + 0.5),
        xLabelOffset: plot.bottom + font + 6,
        zeroX,
        zeroY,
        series,
        labels,
        references: refs(input.referenceLines, inY, yToPixel, 'r'),
        bands: bandList(input.referenceBands, yToPixel, plot.bottom, plot.top, yDomain.log, 'b'),
        xReferences: refs(input.xReferenceLines, inX, xToPixel, 'xr'),
        xBands: bandList(input.xReferenceBands, xToPixel, plot.left, plot.right, xDomain.log, 'xb'),
        yTitle: input.yAxisLabel ? { text: input.yAxisLabel, x: 12, y: middleY, rotate: true } : null,
        xTitle: input.xAxisLabel ? { text: input.xAxisLabel, x: middleX, y: height - 4, rotate: false } : null,
        xToPixel,
        yToPixel,
        pixelToX,
        pixelToY,
    };
};
