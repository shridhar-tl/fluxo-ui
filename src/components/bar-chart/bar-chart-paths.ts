import type React from 'react';

import type { BarChartLineCurve, BarChartMarkerShape } from './bar-chart-types';

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export type BarSide = 'top' | 'bottom' | 'left' | 'right';

export const r2 = (n: number) => Math.round(n * 100) / 100;

const opposite: Record<BarSide, BarSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

export const cornerPath = (rect: Rect, tl: number, tr: number, br: number, bl: number): string => {
    const { x, y, width: w, height: h } = rect;
    if (w <= 0 || h <= 0) return '';
    const p = (px: number, py: number) => `${r2(px)},${r2(py)}`;
    const corner = (cx: number, cy: number, ex: number, ey: number) => ` Q${p(cx, cy)} ${p(ex, ey)}`;
    return (
        `M${p(x + tl, y)} H${r2(x + w - tr)}${corner(x + w, y, x + w, y + tr)}` +
        ` V${r2(y + h - br)}${corner(x + w, y + h, x + w - br, y + h)}` +
        ` H${r2(x + bl)}${corner(x, y + h, x, y + h - bl)}` +
        ` V${r2(y + tl)}${corner(x, y, x + tl, y)} Z`
    );
};

const sideCorners = (side: BarSide, r: number): [number, number, number, number] => {
    if (side === 'top') return [r, r, 0, 0];
    if (side === 'bottom') return [0, 0, r, r];
    if (side === 'right') return [0, r, r, 0];
    return [r, 0, 0, r];
};

export const roundedBarPath = (rect: Rect, radius: number, side: BarSide, roundBase = false): string => {
    const { width: w, height: h } = rect;
    if (w <= 0 || h <= 0) return '';
    const vertical = side === 'top' || side === 'bottom';
    const across = vertical ? w : h;
    const along = vertical ? h : w;
    const r = Math.max(0, Math.min(radius, across / 2, roundBase ? along / 2 : along));
    const tip = sideCorners(side, r);
    const base = roundBase ? sideCorners(opposite[side], r) : [0, 0, 0, 0];
    return cornerPath(rect, tip[0] + base[0], tip[1] + base[1], tip[2] + base[2], tip[3] + base[3]);
};

export const roundedRectPath = (rect: Rect, radius: number): string => {
    const r = Math.max(0, Math.min(radius, rect.width / 2, rect.height / 2));
    return cornerPath(rect, r, r, r, r);
};

export const zigzagPath = (vertical: boolean, center: number, start: number, size: number): string => {
    const teeth = Math.max(2, Math.round(size / 8));
    const step = size / teeth;
    const amplitude = 2.5;
    const points: string[] = [];
    for (let i = 0; i <= teeth; i++) {
        const cross = start + i * step;
        const along = center + (i % 2 === 0 ? amplitude : -amplitude);
        points.push(vertical ? `${r2(cross)},${r2(along)}` : `${r2(along)},${r2(cross)}`);
    }
    return `M${points.join(' L')}`;
};

export interface CurvePoint {
    t: number;
    v: number;
}

const monotoneTangents = (points: CurvePoint[]): number[] => {
    const n = points.length;
    const slopes: number[] = [];
    for (let i = 0; i < n - 1; i++) {
        const dt = points[i + 1].t - points[i].t;
        slopes.push(dt === 0 ? 0 : (points[i + 1].v - points[i].v) / dt);
    }
    const tangents: number[] = new Array(n).fill(0);
    tangents[0] = slopes[0];
    tangents[n - 1] = slopes[n - 2];
    for (let i = 1; i < n - 1; i++) tangents[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
        if (slopes[i] === 0) {
            tangents[i] = 0;
            tangents[i + 1] = 0;
            continue;
        }
        const a = tangents[i] / slopes[i];
        const b = tangents[i + 1] / slopes[i];
        const s = a * a + b * b;
        if (s > 9) {
            const tau = 3 / Math.sqrt(s);
            tangents[i] = tau * a * slopes[i];
            tangents[i + 1] = tau * b * slopes[i];
        }
    }
    return tangents;
};

export const curvePath = (points: CurvePoint[], curve: BarChartLineCurve, vertical: boolean): string => {
    if (!points.length) return '';
    const p = (t: number, v: number) => (vertical ? `${r2(t)},${r2(v)}` : `${r2(v)},${r2(t)}`);
    let d = `M${p(points[0].t, points[0].v)}`;
    if (points.length === 1) return d;
    if (curve === 'step') {
        for (let i = 1; i < points.length; i++) {
            const mid = (points[i - 1].t + points[i].t) / 2;
            d += ` L${p(mid, points[i - 1].v)} L${p(mid, points[i].v)} L${p(points[i].t, points[i].v)}`;
        }
        return d;
    }
    if (curve === 'linear' || points.length < 3) {
        for (let i = 1; i < points.length; i++) d += ` L${p(points[i].t, points[i].v)}`;
        return d;
    }
    const tangents = monotoneTangents(points);
    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const third = (b.t - a.t) / 3;
        d += ` C${p(a.t + third, a.v + tangents[i] * third)} ${p(b.t - third, b.v - tangents[i + 1] * third)} ${p(b.t, b.v)}`;
    }
    return d;
};

export const areaPath = (points: CurvePoint[], curve: BarChartLineCurve, vertical: boolean, base: number): string => {
    if (points.length < 2) return '';
    const p = (t: number, v: number) => (vertical ? `${r2(t)},${r2(v)}` : `${r2(v)},${r2(t)}`);
    const last = points[points.length - 1];
    return `${curvePath(points, curve, vertical)} L${p(last.t, base)} L${p(points[0].t, base)} Z`;
};

export const markerPath = (shape: BarChartMarkerShape, x: number, y: number, size: number): string => {
    const h = size / 2;
    if (shape === 'none') return '';
    if (shape === 'square') return `M${r2(x - h)},${r2(y - h)} H${r2(x + h)} V${r2(y + h)} H${r2(x - h)} Z`;
    if (shape === 'diamond') {
        const d = h * 1.25;
        return `M${r2(x)},${r2(y - d)} L${r2(x + d)},${r2(y)} L${r2(x)},${r2(y + d)} L${r2(x - d)},${r2(y)} Z`;
    }
    if (shape === 'triangle') {
        const d = h * 1.2;
        return `M${r2(x)},${r2(y - d)} L${r2(x + d)},${r2(y + d * 0.8)} L${r2(x - d)},${r2(y + d * 0.8)} Z`;
    }
    return `M${r2(x - h)},${r2(y)} A${r2(h)},${r2(h)} 0 1,0 ${r2(x + h)},${r2(y)} A${r2(h)},${r2(h)} 0 1,0 ${r2(x - h)},${r2(y)} Z`;
};

export const pathStyle = (d: string): React.CSSProperties => ({ d: `path("${d}")` }) as React.CSSProperties;

export const geometryStyle = (x: number, y: number, width: number, height: number): React.CSSProperties =>
    ({ x: `${x}px`, y: `${y}px`, width: `${Math.max(0, width)}px`, height: `${Math.max(0, height)}px` }) as React.CSSProperties;

export const translateStyle = (x: number, y: number, rotate = 0): React.CSSProperties => ({
    transform: rotate ? `translate(${r2(x)}px, ${r2(y)}px) rotate(${-rotate}deg)` : `translate(${r2(x)}px, ${r2(y)}px)`,
});
