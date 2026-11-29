import type React from 'react';

import cn from 'classnames';

import type { ScatterChartLineStyle, ScatterChartMarkerShape } from './scatter-chart-types';

export interface Point {
    x: number;
    y: number;
}

export const r2 = (n: number) => Math.round(n * 100) / 100;

export const polylinePath = (points: Point[]): string => (points.length ? `M${points.map((p) => `${r2(p.x)},${r2(p.y)}`).join(' L')}` : '');

export const markerPath = (shape: ScatterChartMarkerShape, radius: number): string => {
    const h = radius;
    if (h <= 0) return '';
    if (shape === 'square') {
        const s = h * 0.9;
        return `M${r2(-s)},${r2(-s)} H${r2(s)} V${r2(s)} H${r2(-s)} Z`;
    }
    if (shape === 'diamond') {
        const d = h * 1.2;
        return `M0,${r2(-d)} L${r2(d)},0 L0,${r2(d)} L${r2(-d)},0 Z`;
    }
    if (shape === 'triangle') {
        const d = h * 1.15;
        return `M0,${r2(-d)} L${r2(d)},${r2(d * 0.8)} L${r2(-d)},${r2(d * 0.8)} Z`;
    }
    if (shape === 'cross') {
        const d = h * 1.1;
        const t = d * 0.34;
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

const unitPaths = new Map<ScatterChartMarkerShape, string>();

export const unitMarker = (shape: ScatterChartMarkerShape): string => {
    const cached = unitPaths.get(shape);
    if (cached) return cached;
    const d = markerPath(shape, 1);
    unitPaths.set(shape, d);
    return d;
};

export const markerTransform = (x: number, y: number, r: number): React.CSSProperties => ({
    transform: `translate(${r2(x)}px, ${r2(y)}px) scale(${r2(Math.max(0.01, r))})`,
});

export const strokeClass = (prefix: string, lineStyle: ScatterChartLineStyle) =>
    cn(prefix, { 'eui-scatter-chart-path-dashed': lineStyle === 'dashed', 'eui-scatter-chart-path-dotted': lineStyle === 'dotted' });
