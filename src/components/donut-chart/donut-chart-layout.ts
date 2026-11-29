import type { SliceNode } from './donut-chart-data';
import { estimateTextWidth, truncateText } from './donut-chart-format';
import { polar, toRadians, type Point } from './donut-chart-geometry';
import type { DonutChartColor, DonutChartLabelPosition } from './donut-chart-types';

export interface RingRadii {
    inner: number;
    outer: number;
}

export interface LabelText {
    full: string;
    short: string;
}

export interface DonutLabel {
    key: string;
    ring: number;
    text: string;
    kind: 'inside' | 'outside';
    x: number;
    y: number;
    anchor: 'start' | 'middle' | 'end';
    leader: string | null;
    color: DonutChartColor;
    shade: number | null;
}

export interface CenterBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface DonutLayout {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radii: RingRadii[];
    labels: DonutLabel[];
    center: CenterBox | null;
}

export interface DonutLayoutInput {
    width: number;
    height: number;
    rings: SliceNode[][];
    startAngle: number;
    span: number;
    innerRadius: number;
    childRingWidth: number;
    ringGap: number;
    offset: number;
    labelPosition: DonutChartLabelPosition;
    minLabelAngle: number;
    fontSize: number;
    labelText: (node: SliceNode) => LabelText;
}

const minRadius = 36;
const leaderStart = 3;
const elbowReach = 12;
const leaderRun = 10;
const textGap = 4;
const edgePad = 4;
const minCenter = 24;

const computeRadii = (outer: number, hasChildren: boolean, innerRadius: number, childRingWidth: number, ringGap: number): RingRadii[] => {
    const innerEdge = Math.max(0, Math.min(0.95, innerRadius)) * outer;
    if (!hasChildren) return [{ inner: innerEdge, outer }];
    const childWidth = Math.max(6, outer * Math.max(0.05, Math.min(0.5, childRingWidth)));
    const childInner = outer - childWidth;
    const mainOuter = Math.max(4, childInner - Math.max(0, ringGap));
    return [
        { inner: Math.min(innerEdge, Math.max(0, mainOuter - 6)), outer: mainOuter },
        { inner: childInner, outer },
    ];
};

const relativeAngle = (angle: number, start: number): number => {
    let value = angle - start;
    while (value < 0) value += Math.PI * 2;
    while (value >= Math.PI * 2) value -= Math.PI * 2;
    return value;
};

const fitsInside = (node: SliceNode, radii: RingRadii, text: string, fontSize: number, cx: number, cy: number): Point | null => {
    if (!text) return null;
    const thickness = radii.outer - radii.inner;
    if (thickness < fontSize + 4) return null;
    const midRadius = radii.inner > 0 ? (radii.inner + radii.outer) / 2 : radii.outer * 0.62;
    const theta = toRadians((node.a0 + node.a1) / 2);
    const center = polar(cx, cy, midRadius, theta);
    const halfW = estimateTextWidth(text, fontSize) / 2 + 2;
    const halfH = fontSize / 2 + 1;
    const start = toRadians(node.a0);
    const span = toRadians(node.a1 - node.a0);
    const corners = [
        { x: center.x - halfW, y: center.y - halfH },
        { x: center.x + halfW, y: center.y - halfH },
        { x: center.x - halfW, y: center.y + halfH },
        { x: center.x + halfW, y: center.y + halfH },
    ];
    const ok = corners.every((p) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > radii.outer - 1 || distance < radii.inner + 1) return false;
        if (span >= Math.PI * 2 - 1e-4) return true;
        return relativeAngle(Math.atan2(dx, -dy), start) <= span;
    });
    return ok ? center : null;
};

const insideLabel = (node: SliceNode, radii: RingRadii, text: LabelText, fontSize: number, cx: number, cy: number): DonutLabel | null => {
    const sweep = node.a1 - node.a0;
    for (const candidate of text.full === text.short ? [text.full] : [text.full, text.short]) {
        const center = fitsInside(node, radii, candidate, fontSize, cx, cy);
        if (center && sweep > 0) {
            return { key: node.key, ring: node.ring, text: candidate, kind: 'inside', x: center.x, y: center.y, anchor: 'middle', leader: null, color: node.color, shade: node.shade };
        }
    }
    return null;
};

interface OutsideCandidate {
    node: SliceNode;
    text: string;
    theta: number;
    right: boolean;
    y: number;
}

const spreadSide = (items: OutsideCandidate[], spacing: number, top: number, bottom: number): OutsideCandidate[] => {
    const capacity = Math.max(0, Math.floor((bottom - top) / spacing) + 1);
    const kept = items.length > capacity ? items.slice().sort((a, b) => b.node.info.value - a.node.info.value).slice(0, capacity) : items.slice();
    kept.sort((a, b) => a.y - b.y);
    for (let i = 0; i < kept.length; i++) kept[i].y = Math.max(kept[i].y, top, i ? kept[i - 1].y + spacing : top);
    for (let i = kept.length - 1; i >= 0; i--) kept[i].y = Math.min(kept[i].y, bottom, i < kept.length - 1 ? kept[i + 1].y - spacing : bottom);
    for (let i = 0; i < kept.length; i++) kept[i].y = Math.max(kept[i].y, top, i ? kept[i - 1].y + spacing : top);
    return kept;
};

const round = (value: number): number => Math.round(value * 100) / 100;

interface Bounds {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}

const sectorBounds = (startAngle: number, span: number): Bounds => {
    const angles = [startAngle, startAngle + span];
    for (let a = Math.ceil(startAngle / 90) * 90; a < startAngle + span; a += 90) angles.push(a);
    const bounds: Bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    angles.forEach((angle) => {
        const t = toRadians(angle);
        const x = Math.sin(t);
        const y = -Math.cos(t);
        bounds.minX = Math.min(bounds.minX, x);
        bounds.maxX = Math.max(bounds.maxX, x);
        bounds.minY = Math.min(bounds.minY, y);
        bounds.maxY = Math.max(bounds.maxY, y);
    });
    return bounds;
};

interface Frame {
    cx: number;
    cy: number;
    radius: number;
}

const fitFrame = (width: number, height: number, bounds: Bounds, marginX: number, marginY: number, offset: number): Frame => {
    const availW = Math.max(1, width - 2 * (marginX + offset));
    const availH = Math.max(1, height - 2 * (marginY + offset));
    const spanX = Math.max(1e-3, bounds.maxX - bounds.minX);
    const spanY = Math.max(1e-3, bounds.maxY - bounds.minY);
    const radius = Math.max(4, Math.min(availW / spanX, availH / spanY));
    return {
        cx: marginX + offset + (availW - radius * spanX) / 2 - radius * bounds.minX,
        cy: marginY + offset + (availH - radius * spanY) / 2 - radius * bounds.minY,
        radius,
    };
};

export const buildDonutLayout = (input: DonutLayoutInput): DonutLayout => {
    const { width, height, rings, startAngle, span, innerRadius, childRingWidth, ringGap, offset, labelPosition, minLabelAngle, fontSize, labelText } = input;
    const bounds = sectorBounds(startAngle, span);
    let frame = fitFrame(width, height, bounds, edgePad, edgePad, offset);
    const hasChildren = rings[1].length > 0;
    const outerRing = hasChildren ? 1 : 0;
    const texts = new Map<string, LabelText>();
    if (labelPosition !== 'none') rings.forEach((ring) => ring.forEach((node) => texts.set(node.key, labelText(node))));
    let radii = computeRadii(frame.radius, hasChildren, innerRadius, childRingWidth, ringGap);

    const outsideNodes: SliceNode[] = [];
    if (labelPosition === 'outside' || labelPosition === 'auto') {
        rings[outerRing].forEach((node) => {
            const text = texts.get(node.key);
            if (!text?.full || node.a1 - node.a0 <= 0) return;
            if (labelPosition === 'outside' || !insideLabel(node, radii[outerRing], text, fontSize, frame.cx, frame.cy) || node.a1 - node.a0 < minLabelAngle) outsideNodes.push(node);
        });
    }

    let useOutside = outsideNodes.length > 0;
    if (useOutside) {
        const maxText = Math.min(width * 0.3, Math.max(...outsideNodes.map((node) => estimateTextWidth(texts.get(node.key)?.full ?? '', fontSize))));
        const reach = elbowReach + leaderRun + textGap + maxText + edgePad;
        const candidate = fitFrame(width, height, bounds, reach, fontSize, offset);
        if (candidate.radius >= minRadius) {
            frame = candidate;
            radii = computeRadii(frame.radius, hasChildren, innerRadius, childRingWidth, ringGap);
        } else useOutside = false;
    }
    const { cx, cy } = frame;

    const labels: DonutLabel[] = [];
    const outsideKeys = new Set(useOutside ? outsideNodes.map((node) => node.key) : []);
    if (labelPosition !== 'none') {
        rings.forEach((ring, ringIndex) => {
            ring.forEach((node) => {
                if (outsideKeys.has(node.key) || (labelPosition === 'outside' && ringIndex === outerRing)) return;
                if (node.a1 - node.a0 < minLabelAngle) return;
                const text = texts.get(node.key);
                if (!text) return;
                const label = insideLabel(node, radii[ringIndex], text, fontSize, cx, cy);
                if (label) labels.push({ ...label, x: round(label.x), y: round(label.y) });
            });
        });
    }

    if (useOutside) {
        const ringOuter = radii[outerRing].outer;
        const candidates: OutsideCandidate[] = outsideNodes.map((node) => {
            const theta = toRadians((node.a0 + node.a1) / 2);
            const elbow = polar(cx, cy, ringOuter + offset + elbowReach, theta);
            return { node, text: texts.get(node.key)?.full ?? '', theta, right: Math.sin(theta) >= 0, y: elbow.y };
        });
        const spacing = fontSize * 1.4;
        const top = fontSize / 2 + 1;
        const bottom = height - fontSize / 2 - 1;
        [true, false].forEach((right) => {
            spreadSide(
                candidates.filter((c) => c.right === right),
                spacing,
                top,
                bottom,
            ).forEach((c) => {
                const start = polar(cx, cy, ringOuter + offset + leaderStart, c.theta);
                const elbow = polar(cx, cy, ringOuter + offset + elbowReach, c.theta);
                const clearance = ringOuter + offset + elbowReach;
                const dy = c.y - cy;
                const halfChord = Math.sqrt(Math.max(0, clearance * clearance - dy * dy));
                const lineEnd = cx + (right ? 1 : -1) * (Math.max(halfChord, Math.abs(elbow.x - cx)) + leaderRun);
                const textX = lineEnd + (right ? textGap : -textGap);
                const room = right ? width - textX - 1 : textX - 1;
                const text = truncateText(c.text, room, fontSize);
                if (!text) return;
                const elbowX = right ? Math.min(elbow.x, lineEnd) : Math.max(elbow.x, lineEnd);
                labels.push({
                    key: c.node.key,
                    ring: c.node.ring,
                    text,
                    kind: 'outside',
                    x: round(textX),
                    y: round(c.y),
                    anchor: right ? 'start' : 'end',
                    leader: `M${round(start.x)},${round(start.y)}L${round(elbowX)},${round(c.y)}L${round(lineEnd)},${round(c.y)}`,
                    color: c.node.color,
                    shade: c.node.shade,
                });
            });
        });
    }

    const hole = radii[0].inner;
    let center: CenterBox | null = null;
    if (hole >= minCenter) {
        if (bounds.maxY <= 0.01) {
            const boxWidth = Math.floor(hole * 1.6);
            const boxHeight = Math.floor(hole * 0.85);
            center = { x: round(cx - boxWidth / 2), y: round(cy - boxHeight), width: boxWidth, height: boxHeight };
        } else {
            const size = Math.floor(hole * 2 * 0.72);
            center = { x: round(cx - size / 2), y: round(cy - size / 2), width: size, height: size };
        }
    }
    return { width, height, cx: round(cx), cy: round(cy), radii, labels, center };
};
