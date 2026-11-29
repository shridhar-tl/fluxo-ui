import { estimateTextWidth, wrapText } from './polar-area-chart-format';
import { polar, toRadians, type Point } from './polar-area-chart-geometry';
import type { PolarAreaChartColor, PolarAreaChartLineStyle } from './polar-area-chart-types';

export interface ValueLabelInput {
    key: string;
    position: number;
    ratio: number;
    text: string;
}

export interface RingInput {
    id: string;
    ratio: number;
    text: string | null;
}

export interface ReferenceInput {
    id: string;
    ratio: number;
    label: string | null;
    color: PolarAreaChartColor;
    lineStyle: PolarAreaChartLineStyle;
}

export interface PolarAreaLayoutInput {
    width: number;
    height: number;
    startAngle: number;
    span: number;
    step: number;
    innerRadius: number;
    categoryLabels: string[];
    showCategoryLabels: boolean;
    categoryFontSize: number;
    categoryMaxWidth: number;
    valueLabels: ValueLabelInput[];
    valueFontSize: number;
    rings: RingInput[];
    tickFontSize: number;
    references: ReferenceInput[];
}

export interface LabelLine {
    text: string;
    y: number;
}

export interface CategoryLabel {
    position: number;
    x: number;
    lines: LabelLine[];
    full: string;
    anchor: 'start' | 'middle' | 'end';
}

export interface PlacedText extends Point {
    id: string;
    text: string;
}

export interface GridRing {
    id: string;
    d: string;
    label: PlacedText | null;
}

export interface ReferenceShape {
    id: string;
    d: string;
    color: PolarAreaChartColor;
    lineStyle: PolarAreaChartLineStyle;
    label: PlacedText | null;
}

export interface Spoke {
    id: string;
    from: Point;
    to: Point;
}

export interface PolarAreaLayout {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radius: number;
    inner: number;
    rings: GridRing[];
    spokes: Spoke[];
    categoryLabels: CategoryLabel[];
    valueLabels: PlacedText[];
    references: ReferenceShape[];
}

type Baseline = 'above' | 'middle' | 'below';

interface LabelBox {
    angle: number;
    width: number;
    height: number;
    anchor: CategoryLabel['anchor'];
    baseline: Baseline;
}

const edgePad = 4;
const labelGap = 10;
const sideThreshold = 0.15;
const lineHeightRatio = 1.25;
const minRadiusRatio = 0.42;
const maxLabelLines = 2;
const searchSteps = 32;
const labelSpacing = 3;
const crowdedCount = 16;

const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (p: Point) => `${r2(p.x)},${r2(p.y)}`;

const anchorFor = (s: number): CategoryLabel['anchor'] => (Math.abs(s) < sideThreshold ? 'middle' : s > 0 ? 'start' : 'end');
const baselineFor = (c: number): Baseline => (c > sideThreshold ? 'above' : c < -sideThreshold ? 'below' : 'middle');

const sectorAngles = (startAngle: number, span: number): number[] => {
    const angles = [startAngle, startAngle + span];
    const first = Math.ceil(startAngle / 90);
    for (let k = first; k * 90 <= startAngle + span; k++) angles.push(k * 90);
    return angles;
};

interface Bounds {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}

const boxRect = (box: LabelBox, radius: number, gap: number): Bounds => {
    const t = toRadians(box.angle);
    const x = Math.sin(t) * (radius + gap);
    const y = -Math.cos(t) * (radius + gap);
    const minX = box.anchor === 'start' ? x : box.anchor === 'middle' ? x - box.width / 2 : x - box.width;
    const minY = box.baseline === 'above' ? y - box.height : box.baseline === 'middle' ? y - box.height / 2 : y;
    return { minX, maxX: minX + box.width, minY, maxY: minY + box.height };
};

const measure = (radius: number, input: PolarAreaLayoutInput, boxes: LabelBox[], margin: number, gap: number): Bounds => {
    const bounds: Bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    const add = (x: number, y: number) => {
        bounds.minX = Math.min(bounds.minX, x);
        bounds.maxX = Math.max(bounds.maxX, x);
        bounds.minY = Math.min(bounds.minY, y);
        bounds.maxY = Math.max(bounds.maxY, y);
    };
    const inner = radius * input.innerRadius;
    const full = input.span >= 360;
    if (full) {
        add(-(radius + margin), -(radius + margin));
        add(radius + margin, radius + margin);
    } else {
        sectorAngles(input.startAngle, input.span).forEach((angle) => {
            const t = toRadians(angle);
            add(Math.sin(t) * (radius + margin), -Math.cos(t) * (radius + margin));
            add(Math.sin(t) * inner, -Math.cos(t) * inner);
        });
        if (input.rings.some((ring) => ring.text)) {
            const t = toRadians(input.startAngle);
            const offset = polar(0, 0, input.tickFontSize * 1.4, t - Math.PI / 2);
            add(offset.x, offset.y);
            add(Math.sin(t) * radius + offset.x, -Math.cos(t) * radius + offset.y);
        }
    }
    boxes.forEach((box) => {
        const rect = boxRect(box, radius, gap);
        add(rect.minX, rect.minY);
        add(rect.maxX, rect.maxY);
    });
    return bounds;
};

const overlaps = (a: Bounds, b: Bounds): boolean =>
    a.minX < b.maxX + labelSpacing && b.minX < a.maxX + labelSpacing && a.minY < b.maxY + labelSpacing && b.minY < a.maxY + labelSpacing;

const arcPath = (cx: number, cy: number, radius: number, startAngle: number, span: number): string => {
    if (radius <= 0) return '';
    if (span >= 360) {
        return `M${r2(cx - radius)},${r2(cy)} A${r2(radius)},${r2(radius)} 0 1,0 ${r2(cx + radius)},${r2(cy)} A${r2(radius)},${r2(radius)} 0 1,0 ${r2(cx - radius)},${r2(cy)} Z`;
    }
    const from = polar(cx, cy, radius, toRadians(startAngle));
    const to = polar(cx, cy, radius, toRadians(startAngle + span));
    return `M${pt(from)} A${r2(radius)},${r2(radius)} 0 ${span > 180 ? 1 : 0},1 ${pt(to)}`;
};

export const buildPolarAreaLayout = (input: PolarAreaLayoutInput): PolarAreaLayout => {
    const { width, height, startAngle, span, step, innerRadius, showCategoryLabels, categoryFontSize, valueFontSize, tickFontSize } = input;
    const lineHeight = categoryFontSize * lineHeightRatio;
    const hasValueLabels = input.valueLabels.length > 0;
    const margin = hasValueLabels ? valueFontSize * 1.6 : 2;
    const gap = labelGap + (hasValueLabels ? valueFontSize * 1.4 : 0);
    const availableW = Math.max(1, width - edgePad * 2);
    const availableH = Math.max(1, height - edgePad * 2);
    const midAngles = input.categoryLabels.map((_, i) => startAngle + (i + 0.5) * step);
    const upper = Math.max(4, Math.min(availableW, availableH));
    const minRadius = Math.max(16, (Math.min(width, height) / 2) * minRadiusRatio);

    const solve = (boxes: LabelBox[]): number => {
        let lo = 0;
        let hi = upper;
        for (let i = 0; i < searchSteps; i++) {
            const mid = (lo + hi) / 2;
            const b = measure(mid, input, boxes, margin, gap);
            if (b.maxX - b.minX <= availableW && b.maxY - b.minY <= availableH) lo = mid;
            else hi = mid;
        }
        return lo;
    };

    const boxAt = (text: string[], i: number): LabelBox | null => {
        if (!text.length) return null;
        const t = toRadians(midAngles[i]);
        return {
            angle: midAngles[i],
            width: Math.max(...text.map((line) => estimateTextWidth(line, categoryFontSize))),
            height: text.length * lineHeight,
            anchor: anchorFor(Math.sin(t)),
            baseline: baselineFor(Math.cos(t)),
        };
    };

    const boxesFor = (lines: string[][], stride: number): LabelBox[] =>
        lines.flatMap((text, i) => {
            const box = i % stride === 0 ? boxAt(text, i) : null;
            return box ? [box] : [];
        });

    const strideFor = (lines: string[][], r: number): number => {
        const rects = lines.map((text, i) => {
            const box = boxAt(text, i);
            return box ? boxRect(box, r, gap) : null;
        });
        for (let k = 1; k < lines.length; k++) {
            const shown = rects.filter((rect, i): rect is Bounds => rect !== null && i % k === 0);
            const clashes = shown.some((rect, j) => j > 0 && overlaps(shown[j - 1], rect));
            const wraps = span >= 360 && shown.length > 2 && overlaps(shown[shown.length - 1], shown[0]);
            if (!clashes && !wraps) return k;
        }
        return Math.max(1, lines.length);
    };

    const lineLimit = input.categoryLabels.length > crowdedCount ? 1 : maxLabelLines;
    let labelWidth = Math.max(24, input.categoryMaxWidth);
    let wrapped: string[][] = [];
    let stride = 1;
    let radius = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
        wrapped = showCategoryLabels ? input.categoryLabels.map((text) => wrapText(text, labelWidth, categoryFontSize, lineLimit)) : [];
        radius = solve(boxesFor(wrapped, 1));
        stride = strideFor(wrapped, radius);
        if (stride > 1) radius = solve(boxesFor(wrapped, stride));
        if (radius >= minRadius || !showCategoryLabels) break;
        labelWidth = Math.max(24, labelWidth * 0.6);
    }
    radius = Math.max(4, radius);

    const boxes = boxesFor(wrapped, stride);
    const bounds = measure(radius, input, boxes, margin, gap);
    const cx = edgePad + (availableW - (bounds.maxX - bounds.minX)) / 2 - bounds.minX;
    const cy = edgePad + (availableH - (bounds.maxY - bounds.minY)) / 2 - bounds.minY;
    const inner = radius * innerRadius;
    const radial = (ratio: number) => inner + (radius - inner) * ratio;

    const tickTheta = toRadians(startAngle);
    const across = Math.abs(Math.sin(tickTheta));
    const along = Math.abs(Math.cos(tickTheta));
    let lastTick = Number.NEGATIVE_INFINITY;
    let lastTickWidth = 0;
    const ringShapes: GridRing[] = input.rings.map((ring) => {
        const r = radial(ring.ratio);
        const d = arcPath(cx, cy, r, startAngle, span);
        if (!ring.text || r <= tickFontSize) return { id: ring.id, d, label: null };
        const textWidth = estimateTextWidth(ring.text, tickFontSize);
        const needed = across * (lastTickWidth + textWidth) * 0.5 + along * tickFontSize * 1.2 + 4;
        if (r - lastTick < needed) return { id: ring.id, d, label: null };
        lastTick = r;
        lastTickWidth = textWidth;
        const at = polar(cx, cy, r, tickTheta);
        const sideways = across > 0.7;
        const outside = sideways ? polar(0, 0, tickFontSize * 0.8, tickTheta - Math.PI / 2) : { x: 4, y: 0 };
        return { id: ring.id, d, label: { id: ring.id, x: at.x + outside.x - (sideways ? textWidth / 2 : 0), y: at.y + outside.y, text: ring.text } };
    });

    const boundaryCount = span >= 360 ? input.categoryLabels.length : input.categoryLabels.length + 1;
    const spokes: Spoke[] = Array.from({ length: input.categoryLabels.length ? boundaryCount : 0 }, (_, i) => {
        const t = toRadians(startAngle + i * step);
        return { id: `spoke-${i}`, from: polar(cx, cy, inner, t), to: polar(cx, cy, radius, t) };
    });

    const categoryLabels: CategoryLabel[] = wrapped.flatMap((lines, i) => {
        if (i % stride !== 0 || !lines.length) return [];
        const t = toRadians(midAngles[i]);
        const p = polar(cx, cy, radius + gap, t);
        const block = lines.length * lineHeight;
        const baseline = baselineFor(Math.cos(t));
        const top = baseline === 'above' ? p.y - block : baseline === 'middle' ? p.y - block / 2 : p.y;
        return [
            {
                position: i,
                x: p.x,
                lines: lines.map((text, j) => ({ text, y: top + lineHeight * (j + 0.5) })),
                full: input.categoryLabels[i],
                anchor: anchorFor(Math.sin(t)),
            },
        ];
    });

    const placedValues: Bounds[] = [];
    const valueLabels: PlacedText[] = input.valueLabels.flatMap((label) => {
        const at = polar(cx, cy, radial(label.ratio) + valueFontSize * 0.9, toRadians(startAngle + (label.position + 0.5) * step));
        const half = estimateTextWidth(label.text, valueFontSize) / 2;
        const rect = { minX: at.x - half, maxX: at.x + half, minY: at.y - valueFontSize / 2, maxY: at.y + valueFontSize / 2 };
        if (placedValues.some((other) => overlaps(other, rect))) return [];
        placedValues.push(rect);
        return [{ id: label.key, x: at.x, y: at.y, text: label.text }];
    });

    const rings = ringShapes.map((ring) => {
        if (!ring.label) return ring;
        const width = estimateTextWidth(ring.label.text, tickFontSize);
        const rect = { minX: ring.label.x, maxX: ring.label.x + width, minY: ring.label.y - tickFontSize / 2, maxY: ring.label.y + tickFontSize / 2 };
        return placedValues.some((value) => overlaps(value, rect)) ? { ...ring, label: null } : ring;
    });

    const references: ReferenceShape[] = input.references.map((ref) => {
        const r = radial(ref.ratio);
        const at = polar(cx, cy, r, toRadians(startAngle + span / 2));
        return { id: ref.id, d: arcPath(cx, cy, r, startAngle, span), color: ref.color, lineStyle: ref.lineStyle, label: ref.label ? { id: ref.id, x: at.x, y: at.y, text: ref.label } : null };
    });

    return { width, height, cx, cy, radius, inner, rings, spokes, categoryLabels, valueLabels, references };
};
