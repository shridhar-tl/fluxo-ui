import { estimateTextWidth, isFiniteNumber, radialDomain, wrapText } from './radar-chart-format';
import { closedPath, polar, ringPath, type Point } from './radar-chart-paths';
import type {
    RadarChartColor,
    RadarChartCurve,
    RadarChartDatum,
    RadarChartGridShape,
    RadarChartLineStyle,
    RadarChartMarkerShape,
    RadarChartMissingValues,
    RadarChartReferenceRing,
    RadarChartScaleMode,
    RadarChartSeries,
} from './radar-chart-types';

export interface ResolvedSeriesStyle {
    series: RadarChartSeries;
    index: number;
    color: RadarChartColor;
    fill: boolean;
    fillOpacity: number;
    lineWidth: number;
    lineStyle: RadarChartLineStyle;
    curve: RadarChartCurve;
    marker: RadarChartMarkerShape;
    markerSize: number;
    valueLabels: boolean;
}

export interface RadarPoint extends Point {
    value: number;
    ratio: number;
    missing: boolean;
}

export interface RadarValueLabel extends Point {
    id: string;
    text: string;
}

export interface SeriesShape {
    key: string;
    id: string;
    position: number;
    color: RadarChartColor;
    fill: boolean;
    fillOpacity: number;
    lineWidth: number;
    lineStyle: RadarChartLineStyle;
    marker: RadarChartMarkerShape;
    markerSize: number;
    path: string;
    points: RadarPoint[];
    labels: RadarValueLabel[];
}

export interface GridRing {
    id: string;
    d: string;
    label: (Point & { text: string }) | null;
}

export interface AxisLabelLine {
    text: string;
    y: number;
}

export interface AxisLabel {
    index: number;
    x: number;
    lines: AxisLabelLine[];
    full: string;
    anchor: 'start' | 'middle' | 'end';
}

export interface ReferenceShape {
    id: string;
    d: string;
    color: RadarChartColor;
    lineStyle: RadarChartLineStyle;
    label: (Point & { text: string }) | null;
}

export interface RadarLayout {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radius: number;
    angles: number[];
    rings: GridRing[];
    spokes: Point[];
    axisLabels: AxisLabel[];
    references: ReferenceShape[];
    series: SeriesShape[];
}

export interface RadarLayoutInput {
    data: RadarChartDatum[];
    styles: ResolvedSeriesStyle[];
    width: number;
    height: number;
    shape: RadarChartGridShape;
    startAngle: number;
    scaleMode: RadarChartScaleMode;
    min: number | undefined;
    max: number | undefined;
    tickCount: number;
    missingValues: RadarChartMissingValues;
    showAxisLabels: boolean;
    axisLabelFontSize: number;
    axisLabelMaxWidth: number;
    showTickLabels: boolean;
    tickFontSize: number;
    valueFontSize: number;
    referenceRings: RadarChartReferenceRing[];
    axisLabel: (datum: RadarChartDatum, index: number) => string;
    formatTick: (value: number) => string;
    formatLabel: (value: number, style: ResolvedSeriesStyle, datumIndex: number, ratio: number) => string;
}

interface AxisScale {
    min: number;
    max: number;
}

const edgePad = 4;
const labelGap = 10;
const sideThreshold = 0.15;
const lineHeightRatio = 1.25;
const minRadiusRatio = 0.42;
const maxLabelLines = 2;

type Baseline = 'above' | 'middle' | 'below';

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

const valueOf = (datum: RadarChartDatum, key: string): number | null => {
    const raw = datum.values[key];
    return isFiniteNumber(raw) ? raw : null;
};

const sharedExtent = (data: RadarChartDatum[], styles: ResolvedSeriesStyle[]): { lo: number; hi: number } => {
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    data.forEach((datum) =>
        styles.forEach((style) => {
            const value = valueOf(datum, style.series.key);
            if (value === null) return;
            lo = Math.min(lo, value);
            hi = Math.max(hi, value);
        }),
    );
    return Number.isFinite(lo) ? { lo, hi } : { lo: 0, hi: 1 };
};

const axisScales = (input: RadarLayoutInput): { scales: AxisScale[]; ticks: number[]; shared: boolean } => {
    const { data, styles, scaleMode, min, max, tickCount } = input;
    if (scaleMode === 'shared') {
        const { lo, hi } = sharedExtent(data, styles);
        const domain = radialDomain(lo, hi, tickCount, min, max);
        return { scales: data.map(() => ({ min: domain.min, max: domain.max })), ticks: domain.ticks, shared: true };
    }
    const scales = data.map((datum) => {
        const { lo, hi } = sharedExtent([datum], styles);
        const domain = radialDomain(lo, hi, tickCount, datum.min ?? min, datum.max);
        return { min: domain.min, max: domain.max };
    });
    const count = Math.max(1, Math.round(tickCount));
    const ticks = Array.from({ length: count }, (_, i) => (i + 1) / count);
    return { scales, ticks, shared: false };
};

const anchorFor = (s: number): AxisLabel['anchor'] => (Math.abs(s) < sideThreshold ? 'middle' : s > 0 ? 'start' : 'end');
const baselineFor = (c: number): Baseline => (c > sideThreshold ? 'above' : c < -sideThreshold ? 'below' : 'middle');

interface LabelBox {
    angle: number;
    width: number;
    height: number;
    anchor: AxisLabel['anchor'];
    baseline: Baseline;
}

const fitRadius = (boxes: LabelBox[], width: number, height: number, cx: number, cy: number, gap: number, margin: number): number => {
    let radius = Math.min(cx, width - cx, cy, height - cy) - edgePad - margin;
    boxes.forEach(({ angle, width: w, height: h, anchor, baseline }) => {
        const a = (angle * Math.PI) / 180;
        const s = Math.sin(a);
        const c = Math.cos(a);
        const extraRight = anchor === 'start' ? w : anchor === 'middle' ? w / 2 : 0;
        const extraLeft = anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0;
        const extraTop = baseline === 'above' ? h : baseline === 'middle' ? h / 2 : 0;
        const extraBottom = baseline === 'below' ? h : baseline === 'middle' ? h / 2 : 0;
        if (s > 1e-6) radius = Math.min(radius, (width - edgePad - cx - extraRight) / s - gap);
        if (s < -1e-6) radius = Math.min(radius, (cx - edgePad - extraLeft) / -s - gap);
        if (c > 1e-6) radius = Math.min(radius, (cy - edgePad - extraTop) / c - gap);
        if (c < -1e-6) radius = Math.min(radius, (height - edgePad - cy - extraBottom) / -c - gap);
        if (Math.abs(s) <= 1e-6 && cx + extraRight > width - edgePad) radius = Math.min(radius, 0);
        if (Math.abs(c) <= 1e-6 && cy + extraBottom > height - edgePad) radius = Math.min(radius, 0);
    });
    return radius;
};

const outward = (cx: number, cy: number, p: Point, distance: number): Point => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const length = Math.hypot(dx, dy);
    if (length < 0.5) return { x: p.x, y: p.y - distance };
    return { x: p.x + (dx / length) * distance, y: p.y + (dy / length) * distance };
};

export const buildRadarLayout = (input: RadarLayoutInput): RadarLayout => {
    const { data, styles, width, height, shape, startAngle, missingValues, showAxisLabels, axisLabelFontSize, axisLabelMaxWidth, showTickLabels, tickFontSize, valueFontSize } = input;
    const count = data.length;
    const step = count > 0 ? 360 / count : 360;
    const angles = data.map((_, i) => startAngle + i * step);
    const cx = width / 2;
    const cy = height / 2;
    const lineHeight = axisLabelFontSize * lineHeightRatio;
    const anyValueLabels = styles.some((s) => s.valueLabels);
    const largestMarker = styles.reduce((size, s) => Math.max(size, s.marker === 'none' ? 0 : s.markerSize), 0);
    const margin = Math.max(largestMarker / 2 + 3, anyValueLabels ? valueFontSize + 4 : 0);
    const gap = labelGap + (anyValueLabels ? valueFontSize * 0.6 : 0);
    const minRadius = Math.max(16, (Math.min(width, height) / 2) * minRadiusRatio);
    const fullLabels = data.map((datum, i) => input.axisLabel(datum, i));

    let labelWidth = Math.max(24, axisLabelMaxWidth);
    let texts: string[][] = [];
    let radius = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
        texts = showAxisLabels ? fullLabels.map((text) => wrapText(text, labelWidth, axisLabelFontSize, maxLabelLines)) : [];
        const boxes: LabelBox[] = texts.map((lines, i) => {
            const a = (angles[i] * Math.PI) / 180;
            return {
                angle: angles[i],
                width: Math.max(...lines.map((line) => estimateTextWidth(line, axisLabelFontSize))),
                height: lines.length * lineHeight,
                anchor: anchorFor(Math.sin(a)),
                baseline: baselineFor(Math.cos(a)),
            };
        });
        radius = fitRadius(boxes, width, height, cx, cy, gap, showAxisLabels ? 0 : margin);
        if (radius >= minRadius || !showAxisLabels) break;
        labelWidth = Math.max(24, labelWidth * 0.6);
    }
    radius = Math.max(8, radius);

    const { scales, ticks, shared } = axisScales(input);
    const ratioOf = (index: number, value: number) => {
        const scale = scales[index];
        return clamp((value - scale.min) / (scale.max - scale.min || 1), 0, 1);
    };

    const spokes = angles.map((angle) => polar(cx, cy, radius, angle));
    const circle = shape === 'circle';
    const tickAngle = angles[0] ?? startAngle;
    const tickRatios = ticks.map((tick) => (shared ? ratioOf(0, tick) : tick));
    const tickSpacing = tickRatios.reduce((smallest, ratio, i) => Math.min(smallest, radius * (ratio - (i > 0 ? tickRatios[i - 1] : 0))), Number.POSITIVE_INFINITY);
    const tickStride = tickSpacing > 0 ? Math.max(1, Math.ceil((tickFontSize * 1.2) / tickSpacing)) : 1;
    const rings: GridRing[] = ticks.map((tick, i) => {
        const r = radius * tickRatios[i];
        const anchor = polar(cx, cy, r, tickAngle);
        const labelled = shared && showTickLabels && r > tickFontSize && (ticks.length - 1 - i) % tickStride === 0;
        return {
            id: `ring-${i}`,
            d: ringPath(cx, cy, r, angles, circle),
            label: labelled ? { x: anchor.x + 4, y: anchor.y, text: input.formatTick(tick) } : null,
        };
    });

    const axisLabels: AxisLabel[] = texts.map((lines, i) => {
        const a = (angles[i] * Math.PI) / 180;
        const p = polar(cx, cy, radius + gap, angles[i]);
        const block = lines.length * lineHeight;
        const baseline = baselineFor(Math.cos(a));
        const top = baseline === 'above' ? p.y - block : baseline === 'middle' ? p.y - block / 2 : p.y;
        return {
            index: i,
            x: p.x,
            lines: lines.map((text, j) => ({ text, y: top + lineHeight * (j + 0.5) })),
            full: fullLabels[i],
            anchor: anchorFor(Math.sin(a)),
        };
    });

    const references: ReferenceShape[] = input.referenceRings
        .filter((ring) => isFiniteNumber(ring.value))
        .map((ring, i) => {
            const ratio = shared ? ratioOf(0, ring.value) : clamp(ring.value, 0, 1);
            const r = radius * ratio;
            const labelAt = polar(cx, cy, r, tickAngle + step / 2);
            return {
                id: `ref-${i}`,
                d: ringPath(cx, cy, r, angles, circle),
                color: ring.color ?? 'danger',
                lineStyle: ring.lineStyle ?? 'dashed',
                label: ring.label ? { x: labelAt.x, y: labelAt.y, text: ring.label } : null,
            };
        });

    const series: SeriesShape[] = styles.map((style, position) => {
        const key = style.series.key;
        const points: RadarPoint[] = data.map((datum, i) => {
            const raw = valueOf(datum, key);
            const missing = raw === null;
            const ratio = missing ? 0 : ratioOf(i, raw);
            const p = polar(cx, cy, radius * ratio, angles[i]);
            return { x: p.x, y: p.y, value: missing ? Number.NaN : raw, ratio, missing };
        });
        const drawn = points.filter((p) => !p.missing || missingValues === 'zero');
        const labels: RadarValueLabel[] = style.valueLabels
            ? points.flatMap((p, i) => {
                  if (p.missing) return [];
                  const at = outward(cx, cy, p, style.markerSize / 2 + valueFontSize * 0.75);
                  return [{ id: `${key}-${i}`, x: at.x, y: at.y, text: input.formatLabel(p.value, style, i, p.ratio) }];
              })
            : [];
        return {
            key,
            id: `${key}-${style.index}`,
            position,
            color: style.color,
            fill: style.fill,
            fillOpacity: style.fillOpacity,
            lineWidth: style.lineWidth,
            lineStyle: style.lineStyle,
            marker: style.marker,
            markerSize: style.markerSize,
            path: closedPath(drawn, style.curve),
            points,
            labels,
        };
    });

    return { width, height, cx, cy, radius, angles, rings, spokes, axisLabels, references, series };
};

export const nearestAxis = (angles: number[], angle: number): number => {
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    angles.forEach((a, i) => {
        const d = Math.abs((((angle - a) % 360) + 540) % 360 - 180);
        if (d < distance) {
            distance = d;
            best = i;
        }
    });
    return best;
};
