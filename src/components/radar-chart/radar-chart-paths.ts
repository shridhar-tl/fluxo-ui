import type React from 'react';

import type { RadarChartCurve, RadarChartMarkerShape } from './radar-chart-types';

export interface Point {
    x: number;
    y: number;
}

export const r2 = (n: number) => Math.round(n * 100) / 100;

const pt = (p: Point) => `${r2(p.x)},${r2(p.y)}`;

export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const polar = (cx: number, cy: number, radius: number, angle: number): Point => {
    const a = toRadians(angle);
    return { x: cx + radius * Math.sin(a), y: cy - radius * Math.cos(a) };
};

const smoothClosed = (points: Point[]): string => {
    const n = points.length;
    const parts = [`M${pt(points[0])}`];
    for (let i = 0; i < n; i++) {
        const p0 = points[(i - 1 + n) % n];
        const p1 = points[i];
        const p2 = points[(i + 1) % n];
        const p3 = points[(i + 2) % n];
        const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
        const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
        parts.push(`C${pt(c1)} ${pt(c2)} ${pt(p2)}`);
    }
    return `${parts.join(' ')} Z`;
};

export const closedPath = (points: Point[], curve: RadarChartCurve): string => {
    if (!points.length) return '';
    if (points.length === 1) return `M${pt(points[0])} Z`;
    if (curve === 'smooth' && points.length > 2) return smoothClosed(points);
    return `M${pt(points[0])} ${points
        .slice(1)
        .map((p) => `L${pt(p)}`)
        .join(' ')} Z`;
};

export const circlePath = (cx: number, cy: number, radius: number): string => {
    if (radius <= 0) return '';
    return `M${r2(cx - radius)},${r2(cy)} A${r2(radius)},${r2(radius)} 0 1,0 ${r2(cx + radius)},${r2(cy)} A${r2(radius)},${r2(radius)} 0 1,0 ${r2(cx - radius)},${r2(cy)} Z`;
};

export const ringPath = (cx: number, cy: number, radius: number, angles: number[], circle: boolean): string =>
    circle || angles.length < 3 ? circlePath(cx, cy, radius) : closedPath(angles.map((angle) => polar(cx, cy, radius, angle)), 'linear');

export const markerPath = (shape: RadarChartMarkerShape, size: number): string => {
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

export const translateStyle = (x: number, y: number): React.CSSProperties => ({ transform: `translate(${r2(x)}px, ${r2(y)}px)` });
