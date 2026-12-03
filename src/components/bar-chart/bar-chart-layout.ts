import {
    areaPath,
    curvePath,
    roundedBarPath,
    roundedRectPath,
    zigzagPath,
    type BarSide,
    type CurvePoint,
    type Rect,
} from './bar-chart-paths';
import {
    computeValueDomain,
    createValueScale,
    estimateTextWidth,
    labelStride,
    sanitizeValue,
    truncateText,
    type ValueDomain,
    type ValueExtent,
} from './bar-chart-scale';
import type {
    BarChartBarInfo,
    BarChartCategoryReferenceBand,
    BarChartCategoryReferenceLine,
    BarChartColor,
    BarChartDatum,
    BarChartLabelRotation,
    BarChartMarkerShape,
    BarChartMode,
    BarChartOrientation,
    BarChartPattern,
    BarChartReferenceBand,
    BarChartReferenceLine,
    BarChartSeries,
    BarChartStackLabels,
    BarChartValueLabelPosition,
} from './bar-chart-types';

export type { Rect } from './bar-chart-paths';

export interface VisibleSeries {
    series: BarChartSeries;
    index: number;
}

export type BarClip = 'low' | 'high' | null;

export interface BarShape {
    id: string;
    kind: 'bar' | 'point';
    datumIndex: number;
    seriesKey: string;
    seriesPosition: number;
    info: BarChartBarInfo;
    color: BarChartColor;
    rect: Rect;
    hit: Rect;
    path: string;
    breakPath: string;
    clipped: BarClip;
    positive: boolean;
    anchor: { x: number; y: number };
    pattern: BarChartPattern;
    opacity: number;
    marker: BarChartMarkerShape;
    markerSize: number;
}

export interface ValueLabelShape {
    id: string;
    x: number;
    y: number;
    text: string;
    textAnchor: 'start' | 'middle' | 'end';
    inside: boolean;
    color: BarChartColor;
    seriesKey: string | null;
}

export interface TickShape {
    value: number;
    position: number;
    label: string;
    showLabel: boolean;
}

export interface CategoryShape {
    id: string;
    position: number;
    text: string;
    full: string;
    visible: boolean;
    band: Rect;
    slot: Rect | null;
    firstBar: number;
    lastBar: number;
    anchor: { x: number; y: number };
    total: number;
}

export interface ReferenceShape {
    id: string;
    position: number;
    label?: string;
    color?: BarChartColor;
    dashed: boolean;
}

export interface CategoryReferenceShape extends ReferenceShape {
    labelX: number;
    labelY: number;
    labelAnchor: 'start' | 'end';
}

export interface BandShape {
    id: string;
    start: number;
    end: number;
    label?: string;
    color?: BarChartColor;
}

export interface TrackShape {
    id: string;
    path: string;
}

export interface LineShape {
    id: string;
    seriesKey: string;
    color: BarChartColor;
    path: string;
    area: string;
    areaSize: number;
    dashed: boolean;
    width: number;
    opacity: number;
}

export interface PlotArea {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export interface AxisTitleShape {
    text: string;
    x: number;
    y: number;
    rotate: boolean;
}

export interface BarChartLayout {
    width: number;
    height: number;
    plot: PlotArea;
    domain: ValueDomain;
    baseline: number | null;
    ticks: TickShape[];
    secondaryTicks: TickShape[] | null;
    secondaryTickOffset: number;
    categoryLabelOffset: number;
    tickLabelOffset: number;
    categories: CategoryShape[];
    categoryRotation: 0 | 45 | 90;
    customCategoryLabels: boolean;
    categoryBandSize: number;
    bars: BarShape[];
    labels: ValueLabelShape[];
    tracks: TrackShape[];
    lines: LineShape[];
    references: ReferenceShape[];
    bands: BandShape[];
    categoryReferences: CategoryReferenceShape[];
    categoryBands: BandShape[];
    valueTitle: AxisTitleShape | null;
    categoryTitle: AxisTitleShape | null;
    secondaryTitle: AxisTitleShape | null;
}

export interface BarChartLayoutInput {
    data: BarChartDatum[];
    series: VisibleSeries[];
    orientation: BarChartOrientation;
    mode: BarChartMode;
    width: number;
    height: number;
    barGap: number;
    groupGap: number;
    stackGap: number;
    barRadius: number;
    radiusBoth: boolean;
    maxBarSize?: number;
    minBarLength: number;
    showBarBackground: boolean;
    reverseCategories: boolean;
    categoryLabelWidth: number;
    categoryLabelRotation: BarChartLabelRotation;
    customCategorySize: number | null;
    valueAxisLabel?: string;
    categoryAxisLabel?: string;
    secondaryAxisLabel?: string;
    min?: number;
    max?: number;
    secondaryMin?: number;
    secondaryMax?: number;
    tickCount?: number;
    integerTicks?: boolean;
    showValueAxis: boolean;
    showCategoryAxis: boolean;
    axisFontSize: number;
    valueFontSize: number;
    showValues: boolean;
    valueLabelPosition: BarChartValueLabelPosition;
    stackLabels: BarChartStackLabels;
    referenceLines: BarChartReferenceLine[];
    referenceBands: BarChartReferenceBand[];
    categoryReferenceLines: BarChartCategoryReferenceLine[];
    categoryReferenceBands: BarChartCategoryReferenceBand[];
    formatValue: (value: number, info?: BarChartBarInfo) => string;
    formatLabel?: (value: number, info?: BarChartBarInfo) => string;
    formatTick: (value: number) => string;
    formatSecondaryTick: (value: number) => string;
    formatCategory?: (datum: BarChartDatum, index: number) => string;
    getColor: (info: BarChartBarInfo, seriesIndex: number) => BarChartColor;
}

export interface ChartHeightInput {
    orientation: BarChartOrientation;
    height?: number;
    rows: number;
    barSize: number;
    referenceLines: BarChartReferenceLine[];
    valueTitle: boolean;
    secondary: boolean;
    secondaryTitle: boolean;
    showValueAxis: boolean;
    axisFontSize: number;
}

export const defaultAxisFontSize = 10;
export const defaultValueFontSize = 10;
const hiddenAxisSize = 6;
const secondaryAxisSpace = 20;
const edgePad = 8;
const referenceLabelSpace = 14;
const axisTitleSpace = 18;
const axisRowSize = (font: number) => Math.max(16, Math.round(font + 13));
const verticalLabelCap = 110;
const breakInset = 6;
const breakMinLength = 12;
const sin45 = Math.SQRT1_2;
const defaultStack = '\u0000';
const defaultMarkerSize = 7;
const pointHitSize = 24;
const categoryReferenceFont = 11;
const categoryReferenceRow = 16;
const customSlotGap = 4;

const oppositeSide: Record<BarSide, BarSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

export const isLineSeries = (series: BarChartSeries): boolean => series.type === 'line';

export const usesSecondaryAxis = (series: BarChartSeries[]): boolean =>
    series.some((s) => isLineSeries(s) && s.axis === 'secondary') && series.some((s) => !isLineSeries(s) || s.axis !== 'secondary');

export const hasReferenceLabels = (lines: BarChartReferenceLine[]): boolean => lines.some((line) => Boolean(line.label) && Number.isFinite(line.value));

const horizontalTop = (referenceLines: BarChartReferenceLine[], secondary: boolean, secondaryTitle: boolean, showValueAxis: boolean): number =>
    edgePad +
    (secondary ? (showValueAxis ? secondaryAxisSpace : 0) + (secondaryTitle ? axisTitleSpace : 0) : 0) +
    (hasReferenceLabels(referenceLines) ? referenceLabelSpace : 0);

export const resolveChartHeight = (input: ChartHeightInput): number => {
    if (input.orientation === 'vertical') return Math.max(80, input.height ?? 240);
    if (input.height !== undefined) return Math.max(60, input.height);
    const top = horizontalTop(input.referenceLines, input.secondary, input.secondaryTitle, input.showValueAxis);
    return (
        top +
        Math.max(1, input.rows) * Math.max(4, input.barSize) +
        (input.showValueAxis ? axisRowSize(input.axisFontSize) : hiddenAxisSize) +
        (input.valueTitle ? axisTitleSpace : 0)
    );
};

interface Slot {
    members: number[];
}

const buildSlots = (series: VisibleSeries[], barIndexes: number[], mode: BarChartMode): Slot[] => {
    if (mode === 'grouped') return barIndexes.map((j) => ({ members: [j] }));
    const order: string[] = [];
    const groups = new Map<string, number[]>();
    barIndexes.forEach((j) => {
        const key = series[j].series.stack ?? defaultStack;
        const group = groups.get(key);
        if (group) group.push(j);
        else {
            groups.set(key, [j]);
            order.push(key);
        }
    });
    return order.map((key) => ({ members: groups.get(key) ?? [] }));
};

const absoluteSum = (row: (number | null)[], members: number[]) => members.reduce((sum, j) => sum + Math.abs(row[j] ?? 0), 0);

const toPlotted = (raw: (number | null)[][], slots: Slot[], mode: BarChartMode): (number | null)[][] => {
    if (mode !== 'percent') return raw;
    return raw.map((row) => {
        const plotted = row.slice();
        slots.forEach(({ members }) => {
            const sum = absoluteSum(row, members);
            members.forEach((j) => {
                const value = row[j];
                plotted[j] = value === null ? null : sum > 0 ? (value / sum) * 100 : 0;
            });
        });
        return plotted;
    });
};

interface StackTotals {
    pos: number | null;
    neg: number | null;
}

const stackTotals = (row: (number | null)[], members: number[]): StackTotals => {
    let pos: number | null = null;
    let neg: number | null = null;
    members.forEach((j) => {
        const v = row[j];
        if (v === null) return;
        if (v >= 0) pos = (pos ?? 0) + v;
        else neg = (neg ?? 0) + v;
    });
    return { pos, neg };
};

const toExtent = (all: number[]): ValueExtent => (all.length ? { min: Math.min(...all), max: Math.max(...all) } : { min: 0, max: 0 });

const computeExtent = (
    values: (number | null)[][],
    slots: Slot[],
    mode: BarChartMode,
    lines: number[],
    referenceLines: BarChartReferenceLine[],
    referenceBands: BarChartReferenceBand[],
): ValueExtent => {
    const all: number[] = [];
    values.forEach((row) => {
        slots.forEach(({ members }) => {
            if (mode === 'grouped') {
                members.forEach((j) => {
                    const v = row[j];
                    if (v !== null) all.push(v);
                });
                return;
            }
            const totals = stackTotals(row, members);
            all.push(totals.pos ?? 0, totals.neg ?? 0);
        });
        lines.forEach((j) => {
            const v = row[j];
            if (v !== null) all.push(v);
        });
    });
    referenceLines.forEach((line) => Number.isFinite(line.value) && all.push(line.value));
    referenceBands.forEach((band) => {
        if (Number.isFinite(band.from) && Number.isFinite(band.to)) all.push(band.from, band.to);
    });
    return toExtent(all);
};

const lineExtent = (raw: (number | null)[][], lines: number[]): ValueExtent => {
    const all: number[] = [];
    raw.forEach((row) =>
        lines.forEach((j) => {
            const v = row[j];
            if (v !== null) all.push(v);
        }),
    );
    return toExtent(all);
};

const resolveRotation = (setting: BarChartLabelRotation, widest: number, band: number, categoryFont: number): 0 | 45 | 90 => {
    if (setting !== 'auto') return setting;
    if (widest + 8 <= band) return 0;
    return band >= categoryFont + 4 ? 45 : 90;
};

const buildTicks = (domain: ValueDomain, scale: (v: number) => number, format: (v: number) => string, vertical: boolean, tickFont: number): TickShape[] => {
    const spacing = domain.ticks.length > 1 ? Math.abs(scale(domain.ticks[1]) - scale(domain.ticks[0])) : Infinity;
    const labels = domain.ticks.map((t) => format(t));
    const size = vertical ? tickFont + 2 : labels.reduce((acc, text) => Math.max(acc, estimateTextWidth(text, tickFont)), 0);
    const stride = labelStride(size, spacing, vertical ? 4 : 10);
    return domain.ticks.map((value, i) => ({ value, position: scale(value), label: labels[i], showLabel: i % stride === 0 }));
};

const widestTick = (domain: ValueDomain, format: (v: number) => string, tickFont: number) =>
    domain.ticks.reduce((acc, t) => Math.max(acc, estimateTextWidth(format(t), tickFont)), 0);

export const buildBarChartLayout = (input: BarChartLayoutInput): BarChartLayout => {
    const { data, series, orientation, mode, width, height, barGap, barRadius, min, max, showValues, referenceLines, referenceBands, formatValue, formatTick, getColor } =
        input;
    const vertical = orientation === 'vertical';
    const stacking = mode !== 'grouped';
    const tickFont = Math.max(6, input.axisFontSize);
    const categoryFont = tickFont;
    const valueFont = Math.max(6, input.valueFontSize);
    const axisSize = axisRowSize(tickFont);
    const valueLabelSpace = valueFont + 3;
    const count = data.length;
    const barIndexes = series.map((_, j) => j).filter((j) => !isLineSeries(series[j].series));
    const lineIndexes = series.map((_, j) => j).filter((j) => isLineSeries(series[j].series));
    const secondaryEnabled = usesSecondaryAxis(series.map((s) => s.series));
    const isSecondary = (j: number) => secondaryEnabled && series[j].series.axis === 'secondary';
    const secondaryLines = lineIndexes.filter(isSecondary);
    const primaryLines = lineIndexes.filter((j) => !isSecondary(j));
    const hasSecondary = secondaryLines.length > 0;
    const slots = buildSlots(series, barIndexes, mode);
    const raw = data.map((datum) => series.map((s) => sanitizeValue(datum.values[s.series.key])));
    const values = toPlotted(raw, slots, mode);
    const extent = computeExtent(values, slots, mode, primaryLines, referenceLines, referenceBands);
    const percentMin = mode === 'percent' && extent.min >= 0 && min === undefined ? 0 : min;
    const percentMax = mode === 'percent' && extent.max <= 100 && max === undefined && extent.max > 0 ? 100 : max;
    const shares = raw.map((row) => {
        const result: (number | null)[] = row.map(() => null);
        if (!stacking) return result;
        slots.forEach(({ members }) => {
            const sum = absoluteSum(row, members);
            members.forEach((j) => {
                const value = row[j];
                result[j] = value === null || sum === 0 ? null : value / sum;
            });
        });
        return result;
    });
    const infoFor = (datumIndex: number, j: number, value: number): BarChartBarInfo => ({
        datum: data[datumIndex],
        datumIndex,
        series: series[j].series,
        value,
        share: shares[datumIndex][j],
    });
    const labelFormat = input.formatLabel ?? formatValue;
    const labelFor = (info: BarChartBarInfo, plotted: number) =>
        !input.formatLabel && mode === 'percent' && !isLineSeries(info.series) ? `${Math.round(plotted)}%` : labelFormat(info.value, info);
    const categoryText = (datum: BarChartDatum, i: number) => (input.formatCategory ? input.formatCategory(datum, i) : datum.label);

    const outsideTexts: string[] = [];
    if (showValues) {
        values.forEach((row, i) => {
            if (mode === 'stacked' && input.stackLabels !== 'segments') {
                slots.forEach(({ members }) => {
                    const totals = stackTotals(row, members);
                    if (totals.pos !== null) outsideTexts.push(labelFormat(totals.pos));
                    if (totals.neg !== null) outsideTexts.push(labelFormat(totals.neg));
                });
            } else if (mode === 'grouped' && input.valueLabelPosition === 'outside') {
                barIndexes.forEach((j) => {
                    const v = row[j];
                    if (v !== null) outsideTexts.push(labelFor(infoFor(i, j, v), v));
                });
            }
            lineIndexes.forEach((j) => {
                const v = raw[i][j];
                if (v !== null) outsideTexts.push(labelFor(infoFor(i, j, v), v));
            });
        });
    }
    const valueLabelWidth = outsideTexts.reduce((acc, text) => Math.max(acc, estimateTextWidth(text, valueFont)), 0);
    const valueTitleSpace = input.valueAxisLabel ? axisTitleSpace : 0;
    const categoryTitleSpace = input.categoryAxisLabel ? axisTitleSpace : 0;
    const secondaryTitleSpace = hasSecondary && input.secondaryAxisLabel ? axisTitleSpace : 0;
    const secondaryExtent = hasSecondary ? lineExtent(raw, secondaryLines) : null;

    let plot: PlotArea;
    let domain: ValueDomain;
    let secondaryDomain: ValueDomain | null = null;
    let rotation: 0 | 45 | 90 = 0;
    let widest = 0;
    const customSize = input.showCategoryAxis && input.customCategorySize !== null ? Math.max(8, input.customCategorySize) : null;
    const secondaryFor = (primary: ValueDomain) =>
        secondaryExtent ? computeValueDomain(secondaryExtent, Math.max(2, primary.ticks.length - 1), input.secondaryMin, input.secondaryMax, input.integerTicks) : null;

    if (vertical) {
        widest = input.showCategoryAxis && customSize === null
            ? Math.min(verticalLabelCap, data.reduce((acc, d, i) => Math.max(acc, estimateTextWidth(categoryText(d, i), categoryFont)), 0))
            : 0;
        const roughBand = count > 0 ? Math.max(1, width - 56 - valueTitleSpace) / count : 0;
        rotation = input.showCategoryAxis && customSize === null ? resolveRotation(input.categoryLabelRotation, widest, roughBand, categoryFont) : 0;
        const categorySpace = !input.showCategoryAxis
            ? hiddenAxisSize
            : customSize !== null
              ? customSize
              : rotation === 0
              ? axisSize
              : rotation === 45
                ? Math.ceil((widest + categoryFont) * sin45) + 12
                : widest + 14;
        const top = edgePad + (showValues ? valueLabelSpace : 0);
        const bottom = height - categorySpace - categoryTitleSpace;
        const plotHeight = Math.max(1, bottom - top);
        domain = computeValueDomain(extent, input.tickCount ?? Math.min(8, Math.max(2, Math.round(plotHeight / 48))), percentMin, percentMax, input.integerTicks && mode !== 'percent');
        secondaryDomain = secondaryFor(domain);
        const tickWidth = input.showValueAxis ? widestTick(domain, formatTick, tickFont) : 0;
        const left = (input.showValueAxis ? Math.min(Math.max(28, tickWidth + 12), Math.max(28, width * 0.4)) : edgePad) + valueTitleSpace;
        const rightSpace = secondaryDomain
            ? (input.showValueAxis ? Math.min(widestTick(secondaryDomain, input.formatSecondaryTick, tickFont) + 12, width * 0.3) : edgePad) + secondaryTitleSpace
            : 12;
        plot = { left, top, right: Math.max(left + 1, width - rightSpace), bottom: Math.max(top + 1, bottom) };
    } else {
        const top = horizontalTop(referenceLines, hasSecondary, Boolean(secondaryTitleSpace), input.showValueAxis);
        const left = (input.showCategoryAxis ? Math.max(0, Math.min(customSize ?? input.categoryLabelWidth, width * 0.5)) : 4) + categoryTitleSpace;
        const roughWidth = Math.max(1, width - left - 24 - valueLabelWidth);
        domain = computeValueDomain(extent, input.tickCount ?? Math.min(8, Math.max(2, Math.round(roughWidth / 90))), percentMin, percentMax, input.integerTicks && mode !== 'percent');
        secondaryDomain = secondaryFor(domain);
        const halfTickOf = (d: ValueDomain | null, format: (v: number) => string) => {
            const last = d?.ticks[d.ticks.length - 1];
            return last === undefined || !input.showValueAxis ? 0 : estimateTextWidth(format(last), tickFont) / 2;
        };
        const halfTick = Math.max(halfTickOf(domain, formatTick), halfTickOf(secondaryDomain, input.formatSecondaryTick));
        const right = width - Math.max(12, (valueLabelWidth ? valueLabelWidth + 8 : 0) + 4, halfTick + 4);
        const bottomSpace = (input.showValueAxis ? axisSize : hiddenAxisSize) + valueTitleSpace;
        plot = { left, top, right: Math.max(left + 1, right), bottom: Math.max(top + 1, height - bottomSpace) };
    }

    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const scale = vertical ? createValueScale(domain, plot.bottom, plot.top) : createValueScale(domain, plot.left, plot.right);
    const secondaryScale = secondaryDomain
        ? vertical
            ? createValueScale(secondaryDomain, plot.bottom, plot.top)
            : createValueScale(secondaryDomain, plot.left, plot.right)
        : null;
    const catStart = vertical ? plot.left : plot.top;
    const band = count > 0 ? (vertical ? plotWidth : plotHeight) / count : 0;
    const gap = Math.min(0.9, Math.max(0, barGap));
    const groupSize = band * (1 - gap);
    const baseline = domain.min <= 0 && domain.max >= 0 ? scale(0) : null;

    const ticks = buildTicks(domain, scale, formatTick, vertical, tickFont);
    const secondaryTicks = secondaryDomain && secondaryScale ? buildTicks(secondaryDomain, secondaryScale, input.formatSecondaryTick, vertical, tickFont) : null;

    let categoryStride: number;
    let categoryMax: number;
    if (vertical) {
        if (rotation === 0) {
            categoryStride = labelStride(widest, band, 8);
            categoryMax = Math.max(12, Math.min(verticalLabelCap, categoryStride * band - 8));
        } else {
            categoryStride = labelStride(rotation === 45 ? (categoryFont + 2) / sin45 : categoryFont + 2, band, 2);
            categoryMax = verticalLabelCap;
        }
    } else {
        categoryMax = Math.max(12, plot.left - categoryTitleSpace - 10);
        categoryStride = labelStride(categoryFont + 2, band, 2);
    }

    const k = Math.max(1, slots.length);
    const slot = groupSize / k;
    const innerGap = Math.min(0.5, Math.max(0, input.groupGap));
    const pad = k > 1 && slot > 4 ? (slot * innerGap) / 2 : 0;
    const natural = Math.max(0.5, slot - pad * 2);
    const thickness = input.maxBarSize !== undefined && input.maxBarSize > 0 ? Math.min(natural, input.maxBarSize) : natural;
    const stackGap = Math.max(0, input.stackGap);
    const minBarLength = Math.max(0, input.minBarLength);

    const toRect = (offset: number, p0: number, p1: number): Rect =>
        vertical
            ? { x: offset, y: Math.min(p0, p1), width: thickness, height: Math.abs(p1 - p0) }
            : { x: Math.min(p0, p1), y: offset, width: Math.abs(p1 - p0), height: thickness };

    const bars: BarShape[] = [];
    const labels: ValueLabelShape[] = [];
    const categories: CategoryShape[] = [];
    const tracks: TrackShape[] = [];
    const linePoints = new Map<number, (CurvePoint | null)[]>(lineIndexes.map((j) => [j, []]));

    const placeLabel = (id: string, center: number, p1: number, positive: boolean, clipped: boolean, text: string, color: BarChartColor, seriesKey: string | null) => {
        const textWidth = estimateTextWidth(text, valueFont);
        if (vertical) {
            const outsideY = positive ? p1 - 4 : p1 + valueFont + 1;
            const fits = !clipped && (positive ? outsideY - valueFont >= 0 : outsideY <= plot.bottom + 2);
            const y = fits ? outsideY : positive ? p1 + valueFont + 1 : p1 - 4;
            labels.push({ id, x: center, y, text, textAnchor: 'middle', inside: !fits, color, seriesKey });
            return;
        }
        const outsideX = positive ? p1 + 4 : p1 - 4;
        const fits = !clipped && (positive ? outsideX + textWidth <= width : outsideX - textWidth >= plot.left);
        const x = fits ? outsideX : positive ? p1 - 4 : p1 + 4;
        const textAnchor = positive === fits ? 'start' : 'end';
        labels.push({ id, x, y: center, text, textAnchor, inside: !fits, color, seriesKey });
    };

    const fitsInside = (bar: BarShape, text: string) => {
        const along = vertical ? bar.rect.height : bar.rect.width;
        const across = vertical ? bar.rect.width : bar.rect.height;
        const textWidth = estimateTextWidth(text, valueFont);
        return along >= (vertical ? valueFont + 4 : textWidth + 8) && across >= (vertical ? textWidth + 4 : valueFont + 2);
    };

    const placeSegmentLabel = (bar: BarShape, text: string, suffix: string) => {
        if (!fitsInside(bar, text)) return false;
        const x = bar.rect.x + bar.rect.width / 2;
        const y = bar.rect.y + bar.rect.height / 2 + (vertical ? valueFont / 2 - 1 : 0);
        labels.push({ id: `${bar.id}-${suffix}`, x, y, text, textAnchor: 'middle', inside: true, color: bar.color, seriesKey: bar.seriesKey });
        return true;
    };

    const barEnds = (bar: BarShape) => {
        const { x, y, width: w, height: h } = bar.rect;
        if (vertical) return bar.positive ? { tip: y, start: y + h } : { tip: y + h, start: y };
        return bar.positive ? { tip: x + w, start: x } : { tip: x, start: x + w };
    };

    const placeBarLabel = (bar: BarShape, text: string) => {
        const position = input.valueLabelPosition;
        const center = vertical ? bar.anchor.x : bar.anchor.y;
        const { tip, start } = barEnds(bar);
        if (position === 'center' && placeSegmentLabel(bar, text, 'v')) return;
        if ((position === 'inside-end' || position === 'inside-start') && fitsInside(bar, text)) {
            const edge = position === 'inside-end' ? tip : start;
            const lowEdge = edge <= Math.min(tip, start) + 0.01;
            if (vertical) {
                const y = lowEdge ? edge + valueFont + 3 : edge - 5;
                labels.push({ id: `${bar.id}-v`, x: center, y, text, textAnchor: 'middle', inside: true, color: bar.color, seriesKey: bar.seriesKey });
            } else {
                const x = lowEdge ? edge + 5 : edge - 5;
                labels.push({ id: `${bar.id}-v`, x, y: center, text, textAnchor: lowEdge ? 'start' : 'end', inside: true, color: bar.color, seriesKey: bar.seriesKey });
            }
            return;
        }
        placeLabel(`${bar.id}-v`, center, tip, bar.positive, bar.clipped !== null, text, bar.color, bar.seriesKey);
    };

    values.forEach((row, i) => {
        const datum = data[i];
        const slotIndex = input.reverseCategories ? count - 1 - i : i;
        const groupStart = catStart + band * slotIndex + (band - groupSize) / 2;
        const position = catStart + band * (slotIndex + 0.5);
        const startIndex = bars.length;
        const categoryId = `${datum.key ?? 'c'}-${i}`;
        const outerBars = new Set<number>();
        const innerBars = new Set<number>();

        slots.forEach(({ members }, s) => {
            let posAcc = 0;
            let negAcc = 0;
            let lastPos = -1;
            let lastNeg = -1;
            let firstPos = -1;
            let firstNeg = -1;
            const offset = groupStart + s * slot + (slot - thickness) / 2;
            if (input.showBarBackground) {
                tracks.push({ id: `${categoryId}-${s}-t`, path: roundedRectPath(toRect(offset, scale(domain.min), scale(domain.max)), barRadius) });
            }
            members.forEach((j) => {
                const value = row[j];
                const rawValue = raw[i][j];
                if (value === null || rawValue === null) return;
                const info = infoFor(i, j, rawValue);
                const positive = value >= 0;
                const base = stacking ? (positive ? posAcc : negAcc) : 0;
                const end = base + value;
                const hasPrevious = positive ? firstPos >= 0 : firstNeg >= 0;
                if (stacking) {
                    if (positive) posAcc = end;
                    else negAcc = end;
                }
                const clipped: BarClip = end > domain.max ? 'high' : end < domain.min ? 'low' : null;
                let p0 = scale(base);
                let p1 = scale(end);
                if (!stacking && minBarLength > 0 && value !== 0 && Math.abs(p1 - p0) < minBarLength) {
                    const direction = vertical ? (positive ? -1 : 1) : positive ? 1 : -1;
                    p1 = p0 + direction * minBarLength;
                }
                if (stacking && hasPrevious && stackGap > 0) {
                    const shift = Math.min(stackGap, Math.abs(p1 - p0) / 2);
                    p0 += Math.sign(p1 - p0) * shift;
                }
                const rect = toRect(offset, p0, p1);
                const length = Math.abs(p1 - p0);
                const hit: Rect = vertical
                    ? { x: groupStart + s * slot, y: plot.top, width: slot, height: plotHeight }
                    : { x: plot.left, y: groupStart + s * slot, width: plotWidth, height: slot };
                const inward = Math.sign(p0 - p1) || 1;
                const breakPath = clipped && length > breakMinLength ? zigzagPath(vertical, p1 + inward * breakInset, offset, thickness) : '';
                const center = offset + thickness / 2;
                if (value !== 0) {
                    if (positive) {
                        lastPos = bars.length;
                        if (firstPos < 0) firstPos = bars.length;
                    } else {
                        lastNeg = bars.length;
                        if (firstNeg < 0) firstNeg = bars.length;
                    }
                }
                const s0 = series[j].series;
                bars.push({
                    id: `${categoryId}-${s0.key}`,
                    kind: 'bar',
                    datumIndex: i,
                    seriesKey: s0.key,
                    seriesPosition: j,
                    info,
                    color: getColor(info, series[j].index),
                    rect,
                    hit: stacking ? (vertical ? { ...hit, y: rect.y, height: rect.height } : { ...hit, x: rect.x, width: rect.width }) : hit,
                    path: '',
                    breakPath,
                    clipped,
                    positive,
                    anchor: vertical ? { x: center, y: p1 } : { x: p1, y: center },
                    pattern: s0.pattern ?? 'none',
                    opacity: s0.opacity === undefined ? 1 : Math.min(1, Math.max(0.05, s0.opacity)),
                    marker: 'none',
                    markerSize: 0,
                });
            });
            [lastPos, lastNeg].forEach((b) => b >= 0 && outerBars.add(b));
            [firstPos, firstNeg].forEach((b) => b >= 0 && innerBars.add(b));

            if (showValues && mode === 'stacked' && input.stackLabels !== 'segments' && lastPos + lastNeg > -2) {
                const totals = stackTotals(row, members);
                const center = offset + thickness / 2;
                const fallbackColor = bars[Math.max(lastPos, lastNeg)].color;
                if (totals.pos !== null) {
                    const color = lastPos >= 0 ? bars[lastPos].color : fallbackColor;
                    placeLabel(`${categoryId}-${s}-pos`, center, scale(totals.pos), true, totals.pos > domain.max || totals.pos < domain.min, labelFormat(totals.pos), color, null);
                }
                if (totals.neg !== null) {
                    const color = lastNeg >= 0 ? bars[lastNeg].color : fallbackColor;
                    placeLabel(`${categoryId}-${s}-neg`, center, scale(totals.neg), false, totals.neg < domain.min || totals.neg > domain.max, labelFormat(totals.neg), color, null);
                }
            }
        });

        for (let b = startIndex; b < bars.length; b++) {
            const bar = bars[b];
            const outer = !stacking || outerBars.has(b);
            const inner = !stacking || innerBars.has(b);
            const side: BarSide = vertical ? (bar.positive ? 'top' : 'bottom') : bar.positive ? 'right' : 'left';
            const radius = bar.clipped ? 0 : barRadius;
            if (outer) bar.path = roundedBarPath(bar.rect, radius, side, input.radiusBoth && inner);
            else if (inner && input.radiusBoth) bar.path = roundedBarPath(bar.rect, radius, oppositeSide[side]);
            else bar.path = roundedBarPath(bar.rect, 0, side);
            if (!showValues) continue;
            const plotted = values[i][bar.seriesPosition] ?? 0;
            const text = labelFor(bar.info, plotted);
            if (mode === 'grouped') placeBarLabel(bar, text);
            else if (mode === 'percent' || input.stackLabels !== 'total') placeSegmentLabel(bar, text, 's');
        }

        lineIndexes.forEach((j) => {
            const value = raw[i][j];
            const points = linePoints.get(j);
            if (value === null) {
                points?.push(null);
                return;
            }
            const s0 = series[j].series;
            const lineScale = isSecondary(j) && secondaryScale ? secondaryScale : scale;
            const lineDomain = isSecondary(j) && secondaryDomain ? secondaryDomain : domain;
            const pv = lineScale(value);
            const anchor = vertical ? { x: position, y: pv } : { x: pv, y: position };
            const info = infoFor(i, j, value);
            const color = getColor(info, series[j].index);
            const size = Math.max(2, s0.markerSize ?? defaultMarkerSize);
            const shape = s0.marker ?? 'circle';
            const hitSize = Math.max(pointHitSize, size + 12);
            points?.push({ t: position, v: pv });
            const bar: BarShape = {
                id: `${categoryId}-${s0.key}`,
                kind: 'point',
                datumIndex: i,
                seriesKey: s0.key,
                seriesPosition: j,
                info,
                color,
                rect: { x: anchor.x, y: anchor.y, width: 0, height: 0 },
                hit: { x: anchor.x - hitSize / 2, y: anchor.y - hitSize / 2, width: hitSize, height: hitSize },
                path: '',
                breakPath: '',
                clipped: value > lineDomain.max ? 'high' : value < lineDomain.min ? 'low' : null,
                positive: value >= 0,
                anchor,
                pattern: 'none',
                opacity: s0.opacity === undefined ? 1 : Math.min(1, Math.max(0.05, s0.opacity)),
                marker: shape,
                markerSize: size,
            };
            bars.push(bar);
            if (!showValues) return;
            const text = labelFor(info, value);
            const offset = (shape === 'none' ? 0 : size / 2) + 5;
            if (vertical) labels.push({ id: `${bar.id}-v`, x: anchor.x, y: Math.max(valueFont, anchor.y - offset), text, textAnchor: 'middle', inside: false, color, seriesKey: s0.key });
            else labels.push({ id: `${bar.id}-v`, x: anchor.x + offset, y: anchor.y, text, textAnchor: 'start', inside: false, color, seriesKey: s0.key });
        });

        const categoryBars = bars.slice(startIndex);
        const bandRect: Rect = vertical
            ? { x: catStart + band * slotIndex, y: plot.top, width: band, height: plotHeight }
            : { x: plot.left, y: catStart + band * slotIndex, width: plotWidth, height: band };
        const tip = categoryBars.length
            ? vertical
                ? Math.min(...categoryBars.map((bar) => Math.min(bar.rect.y, bar.anchor.y)))
                : Math.max(...categoryBars.map((bar) => Math.max(bar.rect.x + bar.rect.width, bar.anchor.x)))
            : vertical
              ? (baseline ?? plot.bottom)
              : (baseline ?? plot.left);
        const label = categoryText(datum, i);
        const labelSlot: Rect | null =
            customSize === null
                ? null
                : vertical
                  ? { x: bandRect.x, y: plot.bottom + customSlotGap, width: band, height: Math.max(0, customSize - customSlotGap - 2) }
                  : { x: categoryTitleSpace, y: bandRect.y, width: Math.max(0, plot.left - categoryTitleSpace - customSlotGap * 2), height: band };
        categories.push({
            id: categoryId,
            position,
            text: truncateText(label, categoryMax, categoryFont),
            full: label,
            visible: slotIndex % categoryStride === 0,
            band: bandRect,
            slot: labelSlot,
            firstBar: startIndex,
            lastBar: bars.length - 1,
            anchor: vertical ? { x: position, y: tip } : { x: tip, y: position },
            total: barIndexes.reduce<number>((sum, j) => sum + (raw[i][j] ?? 0), 0),
        });
    });

    const lines: LineShape[] = lineIndexes.map((j) => {
        const s0 = series[j].series;
        const points = linePoints.get(j) ?? [];
        const segments: CurvePoint[][] = [];
        let current: CurvePoint[] = [];
        points.forEach((point) => {
            if (point) current.push(point);
            else if (!s0.connectNulls && current.length) {
                segments.push(current);
                current = [];
            }
        });
        if (current.length) segments.push(current);
        const curve = s0.curve ?? 'linear';
        const lineScale = isSecondary(j) && secondaryScale ? secondaryScale : scale;
        const base = lineScale(0);
        const firstColor = bars.find((bar) => bar.kind === 'point' && bar.seriesPosition === j)?.color;
        return {
            id: `l-${s0.key}`,
            seriesKey: s0.key,
            color: firstColor ?? getColor({ datum: data[0], datumIndex: 0, series: s0, value: 0, share: null }, series[j].index),
            path: segments.map((segment) => curvePath(segment, curve, vertical)).join(' '),
            area: s0.area ? segments.map((segment) => areaPath(segment, curve, vertical, base)).join(' ') : '',
            areaSize: s0.area ? segments.flat().reduce((sum, point) => sum + Math.abs(point.v - base), 0) : 0,
            dashed: Boolean(s0.dashed),
            width: Math.max(0.5, s0.lineWidth ?? 2),
            opacity: s0.opacity === undefined ? 1 : Math.min(1, Math.max(0.05, s0.opacity)),
        };
    });

    const references: ReferenceShape[] = referenceLines
        .map((line, i) => ({ line, i }))
        .filter(({ line }) => Number.isFinite(line.value) && line.value >= domain.min && line.value <= domain.max)
        .map(({ line, i }) => ({ id: `r${i}`, position: scale(line.value), label: line.label, color: line.color, dashed: line.dashed !== false }));

    const bands: BandShape[] = referenceBands
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => Number.isFinite(item.from) && Number.isFinite(item.to))
        .map(({ item, i }) => {
            const a = scale(Math.min(item.from, item.to));
            const b = scale(Math.max(item.from, item.to));
            return { id: `b${i}`, start: Math.min(a, b), end: Math.max(a, b), label: item.label, color: item.color };
        })
        .filter((item) => item.end - item.start >= 0.5);

    const catEnd = vertical ? plot.right : plot.bottom;
    const categoryPixel = (at: number) => catStart + band * ((input.reverseCategories ? count - 1 - at : at) + 0.5);
    const clampCategory = (pixel: number) => Math.max(catStart, Math.min(catEnd, pixel));

    const categoryBands: BandShape[] = input.categoryReferenceBands
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => Number.isFinite(item.from) && Number.isFinite(item.to))
        .map(({ item, i }) => {
            const a = clampCategory(categoryPixel(item.from));
            const b = clampCategory(categoryPixel(item.to));
            return { id: `cb${i}`, start: Math.min(a, b), end: Math.max(a, b), label: item.label, color: item.color };
        })
        .filter((item) => item.end - item.start >= 0.5);

    const bandLabelOffset = categoryBands.some((item) => Boolean(item.label)) ? categoryReferenceRow : 0;
    const categoryReferences: CategoryReferenceShape[] = input.categoryReferenceLines
        .map((line, i) => ({ line, i }))
        .filter(({ line }) => Number.isFinite(line.at) && line.at >= -0.5 && line.at <= count - 0.5)
        .map(({ line, i }) => {
            const position = clampCategory(categoryPixel(line.at));
            const textWidth = line.label ? estimateTextWidth(line.label, categoryReferenceFont) : 0;
            if (vertical) {
                const flip = position + 4 + textWidth > plot.right;
                return {
                    id: `cr${i}`,
                    position,
                    label: line.label,
                    color: line.color,
                    dashed: line.dashed !== false,
                    labelX: flip ? position - 4 : position + 4,
                    labelY: plot.top + 12 + bandLabelOffset,
                    labelAnchor: flip ? 'end' : 'start',
                };
            }
            return {
                id: `cr${i}`,
                position,
                label: line.label,
                color: line.color,
                dashed: line.dashed !== false,
                labelX: plot.right - 4,
                labelY: position - 4 - categoryReferenceFont < plot.top ? position + categoryReferenceFont + 3 : position - 4,
                labelAnchor: 'end',
            };
        });

    const plotMiddleX = (plot.left + plot.right) / 2;
    const plotMiddleY = (plot.top + plot.bottom) / 2;
    const valueTitle: AxisTitleShape | null = input.valueAxisLabel
        ? vertical
            ? { text: input.valueAxisLabel, x: 12, y: plotMiddleY, rotate: true }
            : { text: input.valueAxisLabel, x: plotMiddleX, y: height - 4, rotate: false }
        : null;
    const categoryTitle: AxisTitleShape | null = input.categoryAxisLabel
        ? vertical
            ? { text: input.categoryAxisLabel, x: plotMiddleX, y: height - 4, rotate: false }
            : { text: input.categoryAxisLabel, x: 12, y: plotMiddleY, rotate: true }
        : null;
    const secondaryTitle: AxisTitleShape | null =
        hasSecondary && input.secondaryAxisLabel
            ? vertical
                ? { text: input.secondaryAxisLabel, x: width - 8, y: plotMiddleY, rotate: true }
                : { text: input.secondaryAxisLabel, x: plotMiddleX, y: edgePad + 8, rotate: false }
            : null;
    const secondaryTickOffset = vertical ? plot.right + 8 : edgePad + secondaryTitleSpace + tickFont + 1;

    return {
        width,
        height,
        plot,
        domain,
        baseline,
        ticks: input.showValueAxis ? ticks : ticks.map((tick) => ({ ...tick, showLabel: false })),
        secondaryTicks: secondaryTicks && !input.showValueAxis ? secondaryTicks.map((tick) => ({ ...tick, showLabel: false })) : secondaryTicks,
        secondaryTickOffset,
        categoryLabelOffset: plot.bottom + (rotation === 0 ? categoryFont + 5 : 10),
        tickLabelOffset: plot.bottom + tickFont + 5,
        categories: input.showCategoryAxis ? categories : categories.map((category) => ({ ...category, visible: false })),
        categoryRotation: rotation,
        customCategoryLabels: customSize !== null,
        categoryBandSize: band,
        bars,
        labels,
        tracks,
        lines,
        references,
        bands,
        categoryReferences,
        categoryBands,
        valueTitle,
        categoryTitle,
        secondaryTitle,
    };
};
