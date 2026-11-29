import type React from 'react';

import type { LineChartCurve, LineChartMarkerShape } from './line-chart-types';

export interface Point {
    x: number;
    y: number;
}

export const r2 = (n: number) => Math.round(n * 100) / 100;

const pt = (x: number, y: number) => `${r2(x)},${r2(y)}`;

const monotoneTangents = (points: Point[]): number[] => {
    const n = points.length;
    const slopes: number[] = [];
    for (let i = 0; i < n - 1; i++) {
        const dx = points[i + 1].x - points[i].x;
        slopes.push(dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx);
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

const reverseCurve = (curve: LineChartCurve): LineChartCurve => (curve === 'step-after' ? 'step-before' : curve === 'step-before' ? 'step-after' : curve);

const curveCommands = (points: Point[], curve: LineChartCurve): string => {
    const parts: string[] = [];
    if (points.length < 2) return '';
    if (curve === 'step' || curve === 'step-before' || curve === 'step-after') {
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1];
            const b = points[i];
            if (curve === 'step') {
                const mid = (a.x + b.x) / 2;
                parts.push(`L${pt(mid, a.y)} L${pt(mid, b.y)} L${pt(b.x, b.y)}`);
            } else if (curve === 'step-after') parts.push(`L${pt(b.x, a.y)} L${pt(b.x, b.y)}`);
            else parts.push(`L${pt(a.x, b.y)} L${pt(b.x, b.y)}`);
        }
        return parts.join(' ');
    }
    if (curve === 'linear' || points.length < 3) {
        for (let i = 1; i < points.length; i++) parts.push(`L${pt(points[i].x, points[i].y)}`);
        return parts.join(' ');
    }
    const tangents = monotoneTangents(points);
    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const third = (b.x - a.x) / 3;
        parts.push(`C${pt(a.x + third, a.y + tangents[i] * third)} ${pt(b.x - third, b.y - tangents[i + 1] * third)} ${pt(b.x, b.y)}`);
    }
    return parts.join(' ');
};

export const linePath = (points: Point[], curve: LineChartCurve): string => {
    if (!points.length) return '';
    const rest = curveCommands(points, curve);
    return rest ? `M${pt(points[0].x, points[0].y)} ${rest}` : `M${pt(points[0].x, points[0].y)}`;
};

export const areaPath = (top: Point[], bottom: Point[] | number, curve: LineChartCurve): string => {
    if (top.length < 2) return '';
    const first = top[0];
    const last = top[top.length - 1];
    const head = linePath(top, curve);
    if (typeof bottom === 'number') return `${head} L${pt(last.x, bottom)} L${pt(first.x, bottom)} Z`;
    const reversed = bottom.slice().reverse();
    if (!reversed.length) return `${head} Z`;
    const tail = curveCommands(reversed, reverseCurve(curve));
    return `${head} L${pt(reversed[0].x, reversed[0].y)}${tail ? ` ${tail}` : ''} Z`;
};

export const markerPath = (shape: LineChartMarkerShape, size: number): string => {
    const h = size / 2;
    if (shape === 'none' || h <= 0) return '';
    if (shape === 'square') return `M${r2(-h)},${r2(-h)} H${r2(h)} V${r2(h)} H${r2(-h)} Z`;
    if (shape === 'diamond') {
        const d = h * 1.25;
        return `M0,${r2(-d)} L${r2(d)},0 L0,${r2(d)} L${r2(-d)},0 Z`;
    }
    if (shape === 'triangle') {
        const d = h * 1.2;
        return `M0,${r2(-d)} L${r2(d)},${r2(d * 0.8)} L${r2(-d)},${r2(d * 0.8)} Z`;
    }
    if (shape === 'cross') {
        const d = h * 1.15;
        const t = Math.max(1, d / 3);
        return (
            `M${r2(-t)},${r2(-d)} H${r2(t)} V${r2(-t)} H${r2(d)} V${r2(t)} H${r2(t)} V${r2(d)}` +
            ` H${r2(-t)} V${r2(t)} H${r2(-d)} V${r2(-t)} H${r2(-t)} Z`
        );
    }
    return `M${r2(-h)},0 A${r2(h)},${r2(h)} 0 1,0 ${r2(h)},0 A${r2(h)},${r2(h)} 0 1,0 ${r2(-h)},0 Z`;
};

export const pathStyle = (d: string): React.CSSProperties => ({ d: `path("${d}")` }) as React.CSSProperties;

export const translateStyle = (x: number, y: number, rotate = 0): React.CSSProperties => ({
    transform: rotate ? `translate(${r2(x)}px, ${r2(y)}px) rotate(${-rotate}deg)` : `translate(${r2(x)}px, ${r2(y)}px)`,
});

export const geometryStyle = (x: number, y: number, width: number, height: number): React.CSSProperties =>
    ({ x: `${r2(x)}px`, y: `${r2(y)}px`, width: `${r2(Math.max(0, width))}px`, height: `${r2(Math.max(0, height))}px` }) as React.CSSProperties;
