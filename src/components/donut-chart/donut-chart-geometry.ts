export interface Point {
    x: number;
    y: number;
}

export interface ArcInput {
    cx: number;
    cy: number;
    inner: number;
    outer: number;
    a0: number;
    a1: number;
    pad: number;
    corner: number;
}

const epsilon = 1e-6;
const fullSweep = Math.PI * 2 - 1e-4;
const minCorner = 0.5;

export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const polar = (cx: number, cy: number, radius: number, radians: number): Point => ({ x: cx + radius * Math.sin(radians), y: cy - radius * Math.cos(radians) });

const round = (value: number): number => Math.round(value * 100) / 100;

const pt = (p: Point): string => `${round(p.x)},${round(p.y)}`;

const unit = (theta: number): Point => ({ x: Math.sin(theta), y: -Math.cos(theta) });

const normal = (theta: number, sign: number): Point => ({ x: Math.cos(theta) * sign, y: Math.sin(theta) * sign });

const combine = (cx: number, cy: number, u: Point, s: number, n: Point, t: number): Point => ({ x: cx + u.x * s + n.x * t, y: cy + u.y * s + n.y * t });

const arc = (radius: number, large: boolean, sweep: boolean, to: Point): string => `A${round(radius)},${round(radius)} 0 ${large ? 1 : 0} ${sweep ? 1 : 0} ${pt(to)}`;

const ringPath = (cx: number, cy: number, inner: number, outer: number): string => {
    const top = { x: cx, y: cy - outer };
    const bottom = { x: cx, y: cy + outer };
    let d = `M${pt(top)}${arc(outer, true, true, bottom)}${arc(outer, true, true, top)}Z`;
    if (inner > 0) {
        const innerTop = { x: cx, y: cy - inner };
        const innerBottom = { x: cx, y: cy + inner };
        d += `M${pt(innerTop)}${arc(inner, true, false, innerBottom)}${arc(inner, true, false, innerTop)}Z`;
    }
    return d;
};

const apexPoint = (cx: number, cy: number, t0: number, t1: number, d: number): Point => {
    if (d <= 0) return { x: cx, y: cy };
    const sweep = t1 - t0;
    const a = Math.cos(t0);
    const b = Math.sin(t0);
    const c = -Math.cos(t1);
    const e = -Math.sin(t1);
    const det = a * e - b * c;
    if (sweep >= Math.PI - epsilon || Math.abs(det) < epsilon) return polar(cx, cy, d, (t0 + t1) / 2);
    return { x: cx + (d * e - b * d) / det, y: cy + (a * d - c * d) / det };
};

interface Corner {
    edge: Point;
    tangent: Point;
    along: number;
    angle: number;
}

const outerCorner = (cx: number, cy: number, theta: number, sign: number, radius: number, d: number, rc: number): Corner | null => {
    const reach = radius - rc;
    const offset = d + rc;
    if (reach <= offset) return null;
    const s = Math.sqrt(reach * reach - offset * offset);
    const u = unit(theta);
    const n = normal(theta, sign);
    const center = combine(0, 0, u, s, n, offset);
    const ratio = radius / reach;
    const tangent = { x: cx + center.x * ratio, y: cy + center.y * ratio };
    return { edge: combine(cx, cy, u, s, n, d), tangent, along: s, angle: theta + sign * Math.atan2(offset, s) };
};

const innerCorner = (cx: number, cy: number, theta: number, sign: number, radius: number, d: number, rc: number): Corner | null => {
    const reach = radius + rc;
    const offset = d + rc;
    if (reach <= offset) return null;
    const s = Math.sqrt(reach * reach - offset * offset);
    const u = unit(theta);
    const n = normal(theta, sign);
    const center = combine(0, 0, u, s, n, offset);
    const ratio = radius / reach;
    const tangent = { x: cx + center.x * ratio, y: cy + center.y * ratio };
    return { edge: combine(cx, cy, u, s, n, d), tangent, along: s, angle: theta + sign * Math.atan2(offset, s) };
};

const roundedPath = (input: ArcInput, t0: number, t1: number, d: number, rc: number, innerOpen: boolean): string | null => {
    const { cx, cy, inner, outer } = input;
    const o0 = outerCorner(cx, cy, t0, 1, outer, d, rc);
    const o1 = outerCorner(cx, cy, t1, -1, outer, d, rc);
    if (!o0 || !o1 || o1.angle - o0.angle < 0) return null;
    let path = `M${pt(o0.edge)}${arc(rc, false, true, o0.tangent)}${arc(outer, o1.angle - o0.angle > Math.PI, true, o1.tangent)}${arc(rc, false, true, o1.edge)}`;
    if (innerOpen) {
        const i0 = innerCorner(cx, cy, t0, 1, inner, d, rc);
        const i1 = innerCorner(cx, cy, t1, -1, inner, d, rc);
        if (!i0 || !i1 || i1.angle - i0.angle < 0 || i0.along > o0.along || i1.along > o1.along) return null;
        path += `L${pt(i1.edge)}${arc(rc, false, true, i1.tangent)}${arc(inner, i1.angle - i0.angle > Math.PI, false, i0.tangent)}${arc(rc, false, true, i0.edge)}Z`;
        return path;
    }
    const apex = apexPoint(cx, cy, t0, t1, d);
    return `${path}L${pt(apex)}Z`;
};

export const slicePath = (input: ArcInput): string => {
    const { cx, cy, inner, outer, a0, a1, pad, corner } = input;
    if (!(outer > 0) || !(a1 > a0)) return '';
    const t0 = toRadians(a0);
    const t1 = toRadians(a1);
    if (t1 - t0 >= fullSweep) return ringPath(cx, cy, Math.max(0, inner), outer);
    const d = Math.max(0, pad) / 2;
    if (d >= outer) return '';
    const alpha = Math.asin(d / outer);
    const o0 = t0 + alpha;
    const o1 = t1 - alpha;
    if (o1 - o0 <= epsilon) return '';
    const innerOpen = inner > d && t1 - Math.asin(d / inner) - (t0 + Math.asin(d / inner)) > epsilon;
    const maxCorner = Math.min(Math.max(0, corner), (outer - (innerOpen ? inner : 0)) / 2);
    let rc = maxCorner;
    while (rc >= minCorner) {
        const rounded = roundedPath(input, t0, t1, d, rc, innerOpen);
        if (rounded) return rounded;
        rc /= 2;
    }
    let path = `M${pt(polar(cx, cy, outer, o0))}${arc(outer, o1 - o0 > Math.PI, true, polar(cx, cy, outer, o1))}`;
    if (innerOpen) {
        const beta = Math.asin(d / inner);
        const i0 = t0 + beta;
        const i1 = t1 - beta;
        path += `L${pt(polar(cx, cy, inner, i1))}${arc(inner, i1 - i0 > Math.PI, false, polar(cx, cy, inner, i0))}Z`;
        return path;
    }
    return `${path}L${pt(apexPoint(cx, cy, t0, t1, d))}Z`;
};

export const midAngle = (a0: number, a1: number): number => toRadians((a0 + a1) / 2);

export const offsetFor = (a0: number, a1: number, distance: number): Point => {
    const theta = midAngle(a0, a1);
    return { x: round(Math.sin(theta) * distance), y: round(-Math.cos(theta) * distance) };
};
