import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './donut-chart-colors';
import type { SliceNode } from './donut-chart-data';

interface DonutChartDefsProps {
    id: string;
    width: number;
    height: number;
    cx: number;
    cy: number;
    inner: number;
    outer: number;
    reach: number;
    startAngle: number;
    span: number;
    nodes: SliceNode[];
    gradient: boolean;
    reveal: boolean;
}

const round = (value: number) => Math.round(value * 100) / 100;

const DonutChartDefsBase: React.FC<DonutChartDefsProps> = ({ id, width, height, cx, cy, inner, outer, reach, startAngle, span, nodes, gradient, reveal }) => {
    const maskRadius = reach / 2;
    const pathLength = round((100 * 360) / Math.max(1, span));
    const innerStop = outer > 0 ? Math.max(0, Math.min(0.95, inner / outer)) : 0;
    return (
        <defs>
            {reveal && (
                <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
                    <circle
                        className="eui-donut-chart-reveal"
                        cx={round(cx)}
                        cy={round(cy)}
                        r={round(maskRadius)}
                        fill="none"
                        stroke="#fff"
                        strokeWidth={round(maskRadius * 2)}
                        pathLength={pathLength}
                        strokeDasharray={`100 ${pathLength}`}
                        transform={`rotate(${round(startAngle - 90)} ${round(cx)} ${round(cy)})`}
                    />
                </mask>
            )}
            {gradient &&
                nodes.map((node, index) => {
                    const tone = toneProps(node.color);
                    return (
                        <radialGradient
                            key={node.key}
                            id={`${id}-g-${index}`}
                            className={cn('eui-donut-chart-gradient', tone.className)}
                            style={tone.style}
                            gradientUnits="userSpaceOnUse"
                            cx={round(cx)}
                            cy={round(cy)}
                            r={round(outer)}
                        >
                            <stop className="eui-donut-chart-stop eui-donut-chart-stop-inner" offset={round(innerStop)} />
                            <stop className="eui-donut-chart-stop" offset={1} />
                        </radialGradient>
                    );
                })}
        </defs>
    );
};

const DonutChartDefs = memo(DonutChartDefsBase);

export { DonutChartDefs };
