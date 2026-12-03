import type { PlottedSeries, PreparedData } from './line-chart-data';
import { areaPath, linePath, type Point } from './line-chart-paths';
import { downsampleIndices, lowerBound, upperBound } from './line-chart-sampling';
import {
    computeValueDomain,
    createLinearScale,
    createValueScale,
    estimateTextWidth,
    isFiniteNumber,
    labelStride,
    linearTicks,
    truncateText,
    type ValueDomain,
    type ValueExtent,
} from './line-chart-scale';
import { timeTicks, type TimeTick } from './line-chart-time';
import type {
    LineChartColor,
    LineChartCurve,
    LineChartLabelRotation,
    LineChartLineStyle,
    LineChartMarkerShape,
    LineChartMarkerVisibility,
    LineChartMode,
    LineChartReferenceBand,
    LineChartReferenceLine,
    LineChartValueLabels,
    LineChartXRange,
    LineChartYScale,
} from './line-chart-types';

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
    fullLabel: string;
    showLabel: boolean;
    major: boolean;
}

export interface ZoneShape {
    id: string;
    y0: number;
    y1: number;
    color: LineChartColor;
    lineStyle: LineChartLineStyle;
}

export interface MarkerShape {
    id: string;
    pos: number;
    x: number;
    y: number;
    color: LineChartColor;
}

export interface SeriesShape {
    id: string;
    key: string;
    position: number;
    color: LineChartColor;
    path: string;
    area: string;
    lineStyle: LineChartLineStyle;
    width: number;
    opacity: number;
    areaOpacity: number;
    areaSize: number;
    zones: ZoneShape[];
    markers: MarkerShape[];
    markerShape: LineChartMarkerShape;
    markerSize: number;
    secondary: boolean;
    pointCount: number;
}

export interface ValueLabelShape {
    id: string;
    x: number;
    y: number;
    text: string;
    textAnchor: 'start' | 'middle' | 'end';
    color: LineChartColor;
    seriesKey: string;
}

export interface EndLabelShape {
    id: string;
    x: number;
    y: number;
    text: string;
    full: string;
    color: LineChartColor;
    seriesKey: string;
}

export interface ReferenceShape {
    id: string;
    position: number;
    label?: string;
    color?: LineChartColor;
    lineStyle: LineChartLineStyle;
}

export interface BandShape {
    id: string;
    start: number;
    end: number;
    label?: string;
    color?: LineChartColor;
}

export interface AxisTitleShape {
    text: string;
    x: number;
    y: number;
    rotate: boolean;
}

export interface LineChartLayout {
    width: number;
    height: number;
    plot: PlotArea;
    domainFrom: number;
    domainTo: number;
    firstVisible: number;
    lastVisible: number;
    yDomain: ValueDomain;
    secondaryDomain: ValueDomain | null;
    yTicks: TickShape[];
    secondaryTicks: TickShape[] | null;
    xTicks: TickShape[];
    xRotation: 0 | 45 | 90;
    xLabelOffset: number;
    customXLabels: boolean;
    xLabelSlot: { top: number; width: number; height: number };
    secondaryTickOffset: number;
    zeroLine: number | null;
    series: SeriesShape[];
    labels: ValueLabelShape[];
    endLabels: EndLabelShape[];
    references: ReferenceShape[];
    bands: BandShape[];
    xReferences: ReferenceShape[];
    xBands: BandShape[];
    yTitle: AxisTitleShape | null;
    xTitle: AxisTitleShape | null;
    secondaryTitle: AxisTitleShape | null;
    xToPixel: (x: number) => number;
    valueToPixel: (value: number, secondary: boolean) => number;
}

export interface ResolvedSeriesStyle {
    color: LineChartColor;
    curve: LineChartCurve;
    lineWidth: number;
    lineStyle: LineChartLineStyle;
    area: boolean;
    areaOpacity: number;
    marker: LineChartMarkerShape;
    markerSize: number;
    connectNulls: boolean;
    opacity: number;
    valueLabels: LineChartValueLabels;
}

export interface XReferenceInput {
    x: number;
    label?: string;
    color?: LineChartColor;
    lineStyle?: LineChartLineStyle;
}

export interface XBandInput {
    from: number;
    to: number;
    label?: string;
    color?: LineChartColor;
}

export interface LineChartLayoutInput {
    prepared: PreparedData;
    plotted: PlottedSeries[];
    styles: ResolvedSeriesStyle[];
    mode: LineChartMode;
    width: number;
    height: number;
    range: LineChartXRange | null;
    xMin?: number;
    xMax?: number;
    yScale: LineChartYScale;
    includeZero: boolean;
    areaBaseline: number;
    min?: number;
    max?: number;
    secondaryMin?: number;
    secondaryMax?: number;
    tickCount?: number;
    integerTicks?: boolean;
    xTickCount?: number;
    showYAxis: boolean;
    showXAxis: boolean;
    axisFontSize: number;
    valueFontSize: number;
    xLabelRotation: LineChartLabelRotation;
    customXSize: number | null;
    customXSpacing: number | null;
    yAxisLabel?: string;
    xAxisLabel?: string;
    secondaryAxisLabel?: string;
    endLabels: boolean;
    markers: LineChartMarkerVisibility;
    downsample: boolean | number;
    referenceLines: LineChartReferenceLine[];
    referenceBands: LineChartReferenceBand[];
    xReferenceLines: XReferenceInput[];
    xReferenceBands: XBandInput[];
    timeZone: string;
    formatTick: (value: number) => string;
    formatSecondaryTick: (value: number) => string;
    formatXTick: (value: number, tick: TimeTick | null) => string;
    categoryLabel: (position: number) => string;
    formatLabel: (position: number, plotted: PlottedSeries) => string;
    pointColor: ((position: number, plotted: PlottedSeries) => LineChartColor | undefined) | null;
}

export const defaultAxisFontSize = 11;
export const defaultValueFontSize = 10;
const edgePad = 8;
const hiddenAxisSize = 6;
const axisTitleSpace = 18;
const xReferenceLabelSpace = 16;
const labelCap = 110;
const sin45 = Math.SQRT1_2;
const markerDensity = 3;
const markerCountLimit = 600;
const zoneBleed = 1e5;
const endLabelGap = 6;
const minDownsample = 64;
const axisRowSize = (font: number) => Math.max(16, Math.round(font + 13));
const customSlotGap = 4;

const emptyExtent = (): ValueExtent => ({ min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY });

const grow = (extent: ValueExtent, value: number) => {
    if (Number.isNaN(value)) return;
    if (value < extent.min) extent.min = value;
    if (value > extent.max) extent.max = value;
};

const finalExtent = (extent: ValueExtent): ValueExtent => (extent.min <= extent.max ? extent : { min: 0, max: 0 });

const resolveDomainX = (input: LineChartLayoutInput): { fullFrom: number; fullTo: number; from: number; to: number } => {
    const { xs, xType } = input.prepared;
    const n = xs.length;
    const categorical = xType === 'category';
    let fullFrom = categorical ? 0 : n ? xs[0] : 0;
    let fullTo = categorical ? Math.max(0, n - 1) : n ? xs[n - 1] : 1;
    if (!categorical && isFiniteNumber(input.xMin)) fullFrom = input.xMin;
    if (!categorical && isFiniteNumber(input.xMax)) fullTo = input.xMax;
    if (fullTo < fullFrom) [fullFrom, fullTo] = [fullTo, fullFrom];
    let from = fullFrom;
    let to = fullTo;
    if (input.range && isFiniteNumber(input.range.from) && isFiniteNumber(input.range.to)) {
        const a = Math.max(fullFrom, Math.min(input.range.from, input.range.to));
        const b = Math.min(fullTo, Math.max(input.range.from, input.range.to));
        if (b > a || (categorical && b >= a)) {
            from = a;
            to = b;
        }
    }
    if (categorical) return to > from ? { fullFrom, fullTo, from, to } : { fullFrom, fullTo, from: from - 0.5, to: to + 0.5 };
    if (to <= from) {
        const pad = xType === 'time' ? 12 * 3600 * 1000 : Math.abs(from) * 0.1 || 1;
        return { fullFrom, fullTo, from: from - pad, to: to + pad };
    }
    return { fullFrom, fullTo, from, to };
};

const resolveRotation = (setting: LineChartLabelRotation, widest: number, spacing: number, font: number): 0 | 45 | 90 => {
    if (setting !== 'auto') return setting;
    if (widest + 8 <= spacing) return 0;
    return spacing >= font + 4 ? 45 : 90;
};

const categoryStrideFloor = (tickCount: number, xTickCount: number | undefined): number =>
    xTickCount !== undefined && xTickCount >= 1 ? Math.max(1, Math.ceil(tickCount / Math.floor(xTickCount))) : 1;

interface RawXTick {
    value: number;
    label: string;
    major: boolean;
}

const buildRawXTicks = (input: LineChartLayoutInput, from: number, to: number, plotWidth: number, last: number): RawXTick[] => {
    const { xType } = input.prepared;
    const font = input.axisFontSize;
    if (xType === 'category') {
        const ticks: RawXTick[] = [];
        for (let i = Math.max(0, Math.ceil(from)); i <= Math.min(last, Math.floor(to)); i++) ticks.push({ value: i, label: input.categoryLabel(i), major: false });
        return ticks;
    }
    const build = (count: number): RawXTick[] =>
        xType === 'time'
            ? timeTicks(from, to, count, input.timeZone).map((tick) => ({ value: tick.value, label: input.formatXTick(tick.value, tick), major: tick.major }))
            : linearTicks(from, to, count).map((value) => ({ value, label: input.formatXTick(value, null), major: false }));
    const requested = input.xTickCount ?? Math.max(2, Math.min(12, Math.round(plotWidth / 90)));
    let ticks = build(requested);
    if (input.xTickCount === undefined && ticks.length > 1) {
        const widest = ticks.reduce((acc, tick) => Math.max(acc, estimateTextWidth(tick.label, font)), 0);
        const fit = Math.max(2, Math.floor(plotWidth / (widest + 18)));
        if (fit < ticks.length - 1) ticks = build(fit);
    }
    return ticks;
};

const buildYTicks = (domain: ValueDomain, scale: (v: number) => number, format: (v: number) => string, font: number): TickShape[] => {
    const spacing = domain.ticks.length > 1 ? Math.abs(scale(domain.ticks[1]) - scale(domain.ticks[0])) : Infinity;
    const stride = labelStride(font + 2, spacing, 4);
    return domain.ticks.map((value, i) => {
        const label = format(value);
        return { value, position: scale(value), label, fullLabel: label, showLabel: i % stride === 0, major: false };
    });
};

const widestTick = (domain: ValueDomain, format: (v: number) => string, font: number) =>
    domain.ticks.reduce((acc, t) => Math.max(acc, estimateTextWidth(format(t), font)), 0);

const segmentsFor = (values: Float64Array, start: number, end: number, connect: boolean): number[][] => {
    const segments: number[][] = [];
    let current: number[] = [];
    for (let i = start; i <= end; i++) {
        if (Number.isNaN(values[i])) {
            if (!connect && current.length) {
                segments.push(current);
                current = [];
            }
            continue;
        }
        current.push(i);
    }
    if (current.length) segments.push(current);
    return segments;
};

const sampleSegments = (segments: number[][], xs: Float64Array, ys: ArrayLike<number>, threshold: number): number[][] => {
    const total = segments.reduce((sum, segment) => sum + segment.length, 0);
    if (total <= threshold) return segments;
    return segments.map((segment) => downsampleIndices(segment, xs, ys, Math.max(3, Math.round((threshold * segment.length) / total))));
};

const logValues = (values: Float64Array): Float64Array => {
    const result = new Float64Array(values.length);
    for (let i = 0; i < values.length; i++) result[i] = values[i] > 0 ? Math.log10(values[i]) : Number.NaN;
    return result;
};

const spreadLabels = (labels: EndLabelShape[], top: number, bottom: number, gap: number) => {
    labels.sort((a, b) => a.y - b.y);
    for (let i = 0; i < labels.length; i++) {
        const min = i === 0 ? top : labels[i - 1].y + gap;
        if (labels[i].y < min) labels[i].y = min;
    }
    for (let i = labels.length - 1; i >= 0; i--) {
        const max = i === labels.length - 1 ? bottom : labels[i + 1].y - gap;
        if (labels[i].y > max) labels[i].y = max;
    }
};

export const buildLineChartLayout = (input: LineChartLayoutInput): LineChartLayout => {
    const { prepared, plotted, styles, mode, width, height } = input;
    const { xs, xType } = prepared;
    const n = xs.length;
    const font = Math.max(6, input.axisFontSize);
    const valueFont = Math.max(6, input.valueFontSize);
    const { from, to } = resolveDomainX(input);
    const categorical = xType === 'category';
    const inFirst = Math.min(n - 1, lowerBound(xs, from));
    const inLast = Math.max(0, upperBound(xs, to) - 1);
    const hasInside = inFirst <= inLast;
    const first = Math.max(0, (hasInside ? inFirst : Math.min(inFirst, inLast)) - 1);
    const last = Math.min(n - 1, (hasInside ? inLast : Math.max(inFirst, inLast)) + 1);
    const extentFirst = hasInside ? inFirst : first;
    const extentLast = hasInside ? inLast : last;

    const primaryExtent = emptyExtent();
    const secondaryExtent = emptyExtent();
    const hasSecondary = plotted.some((s) => s.secondary);
    plotted.forEach((s) => {
        const extent = s.secondary ? secondaryExtent : primaryExtent;
        for (let i = extentFirst; i <= extentLast; i++) {
            if (mode === 'normal' && Number.isNaN(s.prepared.values[i])) continue;
            grow(extent, s.upper[i]);
            if (s.lower) grow(extent, s.lower[i]);
        }
    });
    const anyArea = styles.some((style) => style.area);
    if (anyArea && mode === 'normal' && input.yScale === 'linear') {
        plotted.forEach((s, j) => {
            if (styles[j].area) grow(s.secondary ? secondaryExtent : primaryExtent, input.areaBaseline);
        });
    }
    input.referenceLines.forEach((line) => {
        if (isFiniteNumber(line.value)) grow(hasSecondary && line.axis === 'secondary' ? secondaryExtent : primaryExtent, line.value);
    });
    input.referenceBands.forEach((band) => {
        if (!isFiniteNumber(band.from) || !isFiniteNumber(band.to)) return;
        const extent = hasSecondary && band.axis === 'secondary' ? secondaryExtent : primaryExtent;
        grow(extent, band.from);
        grow(extent, band.to);
    });
    const yExtent = finalExtent(primaryExtent);
    const percent = mode === 'percent';
    const integerTicks = Boolean(input.integerTicks) && !percent;
    const yMinOverride = input.min ?? (percent && yExtent.min >= 0 ? 0 : undefined);
    const yMaxOverride = input.max ?? (percent && yExtent.max <= 100 && yExtent.max > 0 ? 100 : undefined);

    const yTitleSpace = input.yAxisLabel ? axisTitleSpace : 0;
    const xTitleSpace = input.xAxisLabel ? axisTitleSpace : 0;
    const secondaryTitleSpace = hasSecondary && input.secondaryAxisLabel ? axisTitleSpace : 0;
    const anyValueLabels = styles.some((style) => style.valueLabels !== 'none');
    const xRefLabels = input.xReferenceLines.some((line) => Boolean(line.label)) || input.xReferenceBands.some((band) => Boolean(band.label));

    const endTexts = input.endLabels ? plotted.map((s) => s.prepared.series.label) : [];
    const endWidth = endTexts.length ? Math.min(width * 0.3, endTexts.reduce((acc, text) => Math.max(acc, estimateTextWidth(text, font)), 0) + endLabelGap + 4) : 0;

    const roughLeft = (input.showYAxis ? 44 : edgePad) + yTitleSpace;
    const roughRight = Math.max(12, endWidth, hasSecondary ? 44 + secondaryTitleSpace : 0);
    const roughWidth = Math.max(1, width - roughLeft - roughRight);
    const span = to - from || 1;
    const roughTicks = input.showXAxis ? buildRawXTicks(input, from, to, roughWidth, last) : [];
    let rotation: 0 | 45 | 90 = 0;
    let widestX = 0;
    const customSize = input.showXAxis && input.customXSize !== null ? Math.max(8, input.customXSize) : null;
    if (input.showXAxis && roughTicks.length) {
        widestX = Math.min(labelCap, roughTicks.reduce((acc, tick) => Math.max(acc, estimateTextWidth(tick.label, font)), 0));
    }
    const customSpacing = customSize === null ? 0 : (input.customXSpacing ?? widestX);
    if (input.showXAxis && roughTicks.length && customSize === null) {
        const spacing = categorical ? (roughWidth / Math.max(1, span)) * categoryStrideFloor(roughTicks.length, input.xTickCount) : roughWidth / Math.max(1, roughTicks.length);
        rotation = categorical || input.xLabelRotation !== 'auto' ? resolveRotation(input.xLabelRotation, widestX, spacing, font) : 0;
    }
    const xAxisSpace = !input.showXAxis ? hiddenAxisSize : customSize !== null ? customSize : rotation === 0 ? axisRowSize(font) : rotation === 45 ? Math.ceil((widestX + font) * sin45) + 12 : widestX + 14;
    const top = edgePad + (anyValueLabels ? valueFont + 4 : 0) + (xRefLabels ? xReferenceLabelSpace : 0);
    const bottom = Math.max(top + 1, height - xAxisSpace - xTitleSpace);
    const plotHeight = bottom - top;
    const yTickTarget = input.tickCount ?? Math.min(10, Math.max(2, Math.round(plotHeight / 44)));
    const yDomain = computeValueDomain(yExtent, yTickTarget, input.yScale, input.includeZero, yMinOverride, yMaxOverride, integerTicks);
    const secondaryDomain = hasSecondary
        ? computeValueDomain(finalExtent(secondaryExtent), Math.max(2, yDomain.ticks.length - 1), input.yScale, input.includeZero, input.secondaryMin, input.secondaryMax, integerTicks)
        : null;
    const tickWidth = input.showYAxis ? widestTick(yDomain, input.formatTick, font) : 0;
    const firstXLabel = customSize !== null ? (categorical && roughTicks.length ? customSpacing / 2 : 0) : categorical && roughTicks.length ? Math.min(labelCap, estimateTextWidth(roughTicks[0].label, font)) * (rotation === 0 ? 0.5 : rotation === 45 ? sin45 : 0) : 0;
    const left = Math.max((input.showYAxis ? Math.min(Math.max(28, tickWidth + 12), Math.max(28, width * 0.35)) : edgePad) + yTitleSpace, Math.ceil(firstXLabel) + edgePad);
    const lastXLabel =
        roughTicks.length && rotation === 0 && !input.endLabels && !secondaryDomain
            ? customSize !== null
                ? customSpacing / 2
                : Math.min(labelCap, estimateTextWidth(roughTicks[roughTicks.length - 1].label, font)) / 2
            : 0;
    const secondaryWidth = secondaryDomain ? (input.showYAxis ? Math.min(widestTick(secondaryDomain, input.formatSecondaryTick, font) + 12, width * 0.3) : edgePad) + secondaryTitleSpace : 0;
    const rightSpace = Math.max(12, lastXLabel + 4, secondaryWidth + (endWidth ? endWidth : 0), endWidth);
    const plot: PlotArea = { left, top, right: Math.max(left + 1, width - rightSpace), bottom };
    const plotWidth = plot.right - plot.left;

    const xToPixel = createLinearScale(from, to, plot.left, plot.right);
    const yScaleFn = createValueScale(yDomain, plot.bottom, plot.top);
    const secondaryScaleFn = secondaryDomain ? createValueScale(secondaryDomain, plot.bottom, plot.top) : null;
    const valueToPixel = (value: number, secondary: boolean) => (secondary && secondaryScaleFn ? secondaryScaleFn(value) : yScaleFn(value));

    const rawXTicks = input.showXAxis ? buildRawXTicks(input, from, to, plotWidth, last) : [];
    let xStride = 1;
    let xLabelMax = labelCap;
    let xSpacing = plotWidth;
    if (rawXTicks.length > 1) {
        const spacing = Math.abs(xToPixel(rawXTicks[1].value) - xToPixel(rawXTicks[0].value));
        xSpacing = spacing;
        const minStride = categorical ? categoryStrideFloor(rawXTicks.length, input.xTickCount) : 1;
        if (customSize !== null) {
            xStride = Math.max(minStride, customSpacing > 0 ? labelStride(customSpacing, spacing, customSlotGap) : 1);
        } else if (rotation === 0) {
            const widest = rawXTicks.reduce((acc, tick) => Math.max(acc, estimateTextWidth(tick.label, font)), 0);
            xStride = Math.max(minStride, labelStride(Math.min(widest, labelCap), spacing, 8));
            xLabelMax = categorical ? Math.max(12, Math.min(labelCap, xStride * spacing - 8)) : labelCap;
        } else xStride = Math.max(minStride, labelStride(rotation === 45 ? (font + 2) / sin45 : font + 2, spacing, 2));
    }
    const xTicks: TickShape[] = rawXTicks.map((tick, i) => ({
        value: tick.value,
        position: xToPixel(tick.value),
        label: truncateText(tick.label, xLabelMax, font),
        fullLabel: tick.label,
        showLabel: (categorical ? tick.value : i) % xStride === 0 && tick.value >= from - 1e-9 && tick.value <= to + 1e-9,
        major: tick.major,
    }));

    const threshold =
        input.downsample === false ? Number.POSITIVE_INFINITY : typeof input.downsample === 'number' ? Math.max(minDownsample, Math.round(input.downsample)) : Math.max(minDownsample, Math.round(plotWidth * 2));
    const visibleCount = hasInside ? inLast - inFirst + 1 : 0;
    const log = input.yScale === 'log';
    const labels: ValueLabelShape[] = [];
    const endLabels: EndLabelShape[] = [];
    const sharedIndices = new Map<string, number[]>();

    const sharedFor = (s: PlottedSeries): number[] => {
        const cached = sharedIndices.get(s.groupKey);
        if (cached) return cached;
        const members = plotted.filter((p) => p.groupKey === s.groupKey);
        const totals = new Float64Array(n);
        for (let i = first; i <= last; i++) {
            let top = 0;
            members.forEach((m) => {
                if (Math.abs(m.upper[i]) > Math.abs(top)) top = m.upper[i];
            });
            totals[i] = top;
        }
        const all: number[] = [];
        for (let i = first; i <= last; i++) all.push(i);
        const result = all.length > threshold ? downsampleIndices(all, xs, totals, threshold) : all;
        sharedIndices.set(s.groupKey, result);
        return result;
    };

    const seriesShapes: SeriesShape[] = plotted.map((s, j) => {
        const style = styles[j];
        const key = s.prepared.series.key;
        const values = s.prepared.values;
        const toPoint = (i: number): Point => ({ x: xToPixel(xs[i]), y: valueToPixel(s.upper[i], s.secondary) });
        let pathParts: string[];
        let areaParts: string[] = [];
        let areaSize = 0;
        let sampled: number[][];
        if (mode === 'normal') {
            const segments = segmentsFor(values, first, last, style.connectNulls);
            sampled = sampleSegments(segments, xs, log ? logValues(values) : values, threshold);
            const baseline = valueToPixel(log ? (s.secondary && secondaryDomain ? secondaryDomain.min : yDomain.min) : input.areaBaseline, s.secondary);
            const baseClamped = Math.max(plot.top, Math.min(plot.bottom, baseline));
            pathParts = sampled.map((segment) => linePath(segment.map(toPoint), style.curve));
            if (style.area) {
                areaParts = sampled.map((segment) => areaPath(segment.map(toPoint), baseClamped, style.curve)).filter(Boolean);
                sampled.forEach((segment) => segment.forEach((i) => (areaSize += Math.abs(toPoint(i).y - baseClamped))));
            }
        } else {
            const indices = sharedFor(s);
            sampled = indices.length ? [indices] : [];
            const tops = indices.map(toPoint);
            pathParts = tops.length ? [linePath(tops, style.curve)] : [];
            const lower = s.lower;
            if (style.area && lower && tops.length > 1) {
                const bottoms = indices.map((i) => ({ x: xToPixel(xs[i]), y: valueToPixel(lower[i], s.secondary) }));
                areaParts = [areaPath(tops, bottoms, style.curve)];
            }
        }

        const markerShape = style.marker;
        const markerSize = Math.max(2, style.markerSize);
        const sampledCount = sampled.reduce((sum, segment) => sum + segment.length, 0);
        const showAll =
            markerShape !== 'none' &&
            (style.valueLabels === 'all' ||
                (input.markers === 'always' && sampledCount <= markerCountLimit * 4) ||
                (input.markers === 'auto' && visibleCount > 0 && visibleCount <= markerCountLimit && plotWidth / visibleCount >= markerSize * markerDensity));
        const markers: MarkerShape[] = [];
        const pushMarker = (i: number) => {
            if (i < inFirst || i > inLast) return;
            if (Number.isNaN(values[i])) return;
            const point = toPoint(i);
            markers.push({ id: `${key}-${i}`, pos: i, x: point.x, y: point.y, color: input.pointColor?.(i, s) ?? style.color });
        };
        if (showAll && input.markers !== 'never') sampled.forEach((segment) => segment.forEach(pushMarker));
        else if (mode === 'normal') sampled.forEach((segment) => segment.length === 1 && pushMarker(segment[0]));

        const labelMode = style.valueLabels;
        if (labelMode !== 'none' && hasInside) {
            const candidates: number[] = [];
            if (labelMode === 'all') sampled.forEach((segment) => segment.forEach((i) => i >= inFirst && i <= inLast && candidates.push(i)));
            else {
                let lastValid = -1;
                let minIndex = -1;
                let maxIndex = -1;
                for (let i = inFirst; i <= inLast; i++) {
                    if (Number.isNaN(values[i])) continue;
                    lastValid = i;
                    if (minIndex < 0 || s.upper[i] < s.upper[minIndex]) minIndex = i;
                    if (maxIndex < 0 || s.upper[i] > s.upper[maxIndex]) maxIndex = i;
                }
                if (labelMode === 'last' && lastValid >= 0) candidates.push(lastValid);
                if (labelMode === 'extremes') {
                    if (maxIndex >= 0) candidates.push(maxIndex);
                    if (minIndex >= 0 && minIndex !== maxIndex) candidates.push(minIndex);
                }
            }
            let previousRight = Number.NEGATIVE_INFINITY;
            const offset = (markerShape === 'none' ? 0 : markerSize / 2) + 5;
            candidates.forEach((i) => {
                if (Number.isNaN(values[i])) return;
                const point = toPoint(i);
                const text = input.formatLabel(i, s);
                const textWidth = estimateTextWidth(text, valueFont);
                if (labelMode === 'all' && point.x - textWidth / 2 < previousRight + 4) return;
                const isMin = labelMode === 'extremes' && candidates.length > 1 && i === candidates[1];
                const below = isMin || point.y - offset - valueFont < 0;
                labels.push({
                    id: `${key}-${i}-v`,
                    x: point.x,
                    y: below ? point.y + offset + valueFont : point.y - offset,
                    text,
                    textAnchor: 'middle',
                    color: style.color,
                    seriesKey: key,
                });
                previousRight = point.x + textWidth / 2;
            });
        }

        if (input.endLabels && hasInside) {
            let lastValid = -1;
            for (let i = inLast; i >= inFirst; i--) {
                if (!Number.isNaN(values[i])) {
                    lastValid = i;
                    break;
                }
            }
            if (lastValid >= 0) {
                const point = toPoint(lastValid);
                const full = s.prepared.series.label;
                endLabels.push({
                    id: `${key}-end`,
                    x: plot.right + endLabelGap,
                    y: Math.max(plot.top, Math.min(plot.bottom, point.y)),
                    text: truncateText(full, Math.max(12, endWidth - endLabelGap - 4), font),
                    full,
                    color: style.color,
                    seriesKey: key,
                });
            }
        }

        const zones: ZoneShape[] = [];
        const zoneList = s.prepared.series.zones ?? [];
        let previous = Number.NEGATIVE_INFINITY;
        zoneList.forEach((zone, z) => {
            const until = isFiniteNumber(zone.until) ? zone.until : Number.POSITIVE_INFINITY;
            if (until <= previous) return;
            const yLow = previous === Number.NEGATIVE_INFINITY ? plot.bottom + zoneBleed : valueToPixel(previous, s.secondary);
            const yHigh = until === Number.POSITIVE_INFINITY ? plot.top - zoneBleed : valueToPixel(until, s.secondary);
            zones.push({ id: `${z}`, y0: Math.min(yLow, yHigh), y1: Math.max(yLow, yHigh), color: zone.color ?? style.color, lineStyle: zone.lineStyle ?? style.lineStyle });
            previous = until;
        });
        if (zones.length && previous !== Number.POSITIVE_INFINITY) {
            const yLow = valueToPixel(previous, s.secondary);
            zones.push({ id: 'rest', y0: plot.top - zoneBleed, y1: yLow, color: style.color, lineStyle: style.lineStyle });
        }

        pathParts = pathParts.filter(Boolean);
        return {
            id: `s-${key}-${s.prepared.index}`,
            key,
            position: j,
            color: style.color,
            path: pathParts.join(' '),
            area: areaParts.join(' '),
            lineStyle: style.lineStyle,
            width: style.lineWidth,
            opacity: style.opacity,
            areaOpacity: style.areaOpacity,
            areaSize,
            zones,
            markers,
            markerShape: markerShape === 'none' ? 'circle' : markerShape,
            markerSize: markerShape === 'none' ? Math.max(3, style.lineWidth * 2) : markerSize,
            secondary: s.secondary,
            pointCount: sampledCount,
        };
    });

    if (endLabels.length) spreadLabels(endLabels, plot.top + font / 2, plot.bottom - font / 2, font + 3);

    const yRefScale = (axis: string | undefined) => (value: number) => valueToPixel(value, hasSecondary && axis === 'secondary');
    const references: ReferenceShape[] = input.referenceLines
        .map((line, i) => ({ line, i }))
        .filter(({ line }) => {
            if (!isFiniteNumber(line.value)) return false;
            const domain = hasSecondary && line.axis === 'secondary' && secondaryDomain ? secondaryDomain : yDomain;
            return line.value >= domain.min && line.value <= domain.max;
        })
        .map(({ line, i }) => ({
            id: `r${i}`,
            position: yRefScale(line.axis)(line.value),
            label: line.label,
            color: line.color,
            lineStyle: line.lineStyle ?? 'dashed',
        }));

    const bands: BandShape[] = input.referenceBands
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => isFiniteNumber(item.from) && isFiniteNumber(item.to))
        .map(({ item, i }) => {
            const scale = yRefScale(item.axis);
            const a = Math.max(plot.top, Math.min(plot.bottom, scale(item.from)));
            const b = Math.max(plot.top, Math.min(plot.bottom, scale(item.to)));
            return { id: `b${i}`, start: Math.min(a, b), end: Math.max(a, b), label: item.label, color: item.color };
        })
        .filter((item) => item.end - item.start >= 0.5);

    const xReferences: ReferenceShape[] = input.xReferenceLines
        .map((line, i) => ({ line, i }))
        .filter(({ line }) => isFiniteNumber(line.x) && line.x >= from && line.x <= to)
        .map(({ line, i }) => ({ id: `xr${i}`, position: xToPixel(line.x), label: line.label, color: line.color, lineStyle: line.lineStyle ?? 'dashed' }));

    const xBands: BandShape[] = input.xReferenceBands
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => isFiniteNumber(item.from) && isFiniteNumber(item.to))
        .map(({ item, i }) => {
            const lo = Math.min(item.from, item.to) - (categorical ? 0.5 : 0);
            const hi = Math.max(item.from, item.to) + (categorical ? 0.5 : 0);
            const a = Math.max(plot.left, Math.min(plot.right, xToPixel(lo)));
            const b = Math.max(plot.left, Math.min(plot.right, xToPixel(hi)));
            return { id: `xb${i}`, start: a, end: b, label: item.label, color: item.color };
        })
        .filter((item) => item.end - item.start >= 0.5);

    const middleX = (plot.left + plot.right) / 2;
    const middleY = (plot.top + plot.bottom) / 2;
    const zeroLine = !yDomain.log && yDomain.min < 0 && yDomain.max > 0 ? yScaleFn(0) : null;

    return {
        width,
        height,
        plot,
        domainFrom: from,
        domainTo: to,
        firstVisible: hasInside ? inFirst : first,
        lastVisible: hasInside ? inLast : last,
        yDomain,
        secondaryDomain,
        yTicks: buildYTicks(yDomain, yScaleFn, input.formatTick, font).map((tick) => (input.showYAxis ? tick : { ...tick, showLabel: false })),
        secondaryTicks:
            secondaryDomain && secondaryScaleFn
                ? buildYTicks(secondaryDomain, secondaryScaleFn, input.formatSecondaryTick, font).map((tick) => (input.showYAxis ? tick : { ...tick, showLabel: false }))
                : null,
        xTicks,
        xRotation: rotation,
        xLabelOffset: plot.bottom + (rotation === 0 ? font + 6 : 10),
        customXLabels: customSize !== null,
        xLabelSlot: {
            top: plot.bottom + customSlotGap,
            width: customSize === null ? 0 : Math.max(0, Math.min(plotWidth, xStride * xSpacing - customSlotGap)),
            height: customSize === null ? 0 : Math.max(0, customSize - customSlotGap - 2),
        },
        secondaryTickOffset: plot.right + 8 + endWidth,
        zeroLine,
        series: seriesShapes,
        labels,
        endLabels,
        references,
        bands,
        xReferences,
        xBands,
        yTitle: input.yAxisLabel ? { text: input.yAxisLabel, x: 12, y: middleY, rotate: true } : null,
        xTitle: input.xAxisLabel ? { text: input.xAxisLabel, x: middleX, y: height - 4, rotate: false } : null,
        secondaryTitle: hasSecondary && input.secondaryAxisLabel ? { text: input.secondaryAxisLabel, x: width - 8, y: middleY, rotate: true } : null,
        xToPixel,
        valueToPixel,
    };
};
