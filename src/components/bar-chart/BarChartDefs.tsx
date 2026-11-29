import React, { memo } from 'react';

import type { PlotArea } from './bar-chart-layout';

interface BarChartDefsProps {
    id: string;
    clipId: string;
    plot: PlotArea;
    gradient: boolean;
    patterns: boolean;
}

const gradients: { key: string; x1: number; y1: number; x2: number; y2: number }[] = [
    { key: 'up', x1: 0, y1: 0, x2: 0, y2: 1 },
    { key: 'down', x1: 0, y1: 1, x2: 0, y2: 0 },
    { key: 'right', x1: 1, y1: 0, x2: 0, y2: 0 },
    { key: 'left', x1: 0, y1: 0, x2: 1, y2: 0 },
];

const tipStop: React.CSSProperties = { stopColor: 'var(--eui-bg)', stopOpacity: 0 };
const baseStop: React.CSSProperties = { stopColor: 'var(--eui-bg)', stopOpacity: 0.35 };

const BarChartDefsBase: React.FC<BarChartDefsProps> = ({ id, clipId, plot, gradient, patterns }) => (
    <defs>
        <clipPath id={clipId}>
            <rect x={plot.left} y={plot.top} width={plot.right - plot.left} height={plot.bottom - plot.top} />
        </clipPath>
        {gradient &&
            gradients.map((g) => (
                <linearGradient key={g.key} id={`${id}-g-${g.key}`} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}>
                    <stop offset="0" style={tipStop} />
                    <stop offset="1" style={baseStop} />
                </linearGradient>
            ))}
        {patterns && (
            <>
                <pattern id={`${id}-p-stripes`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="2.5" height="6" className="eui-bar-chart-pattern-mark" />
                </pattern>
                <pattern id={`${id}-p-dots`} width="6" height="6" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="1.3" className="eui-bar-chart-pattern-mark" />
                </pattern>
                <pattern id={`${id}-p-crosshatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="1.5" height="6" className="eui-bar-chart-pattern-mark" />
                    <rect width="6" height="1.5" className="eui-bar-chart-pattern-mark" />
                </pattern>
            </>
        )}
    </defs>
);

const BarChartDefs = memo(BarChartDefsBase);

export { BarChartDefs };
