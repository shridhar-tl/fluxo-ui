import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './polar-area-chart-colors';
import type { WedgeNode } from './polar-area-chart-data';
import { slicePath } from './polar-area-chart-geometry';

interface PolarAreaChartWedgesProps {
    nodes: WedgeNode[];
    cx: number;
    cy: number;
    inner: number;
    radius: number;
    pad: number;
    corner: number;
    activeKey: string | null;
    isFocused: ((node: WedgeNode) => boolean) | null;
}

const PolarAreaChartWedgesBase: React.FC<PolarAreaChartWedgesProps> = ({ nodes, cx, cy, inner, radius, pad, corner, activeKey, isFocused }) => {
    const radial = (ratio: number) => inner + (radius - inner) * ratio;
    return (
        <g className="eui-polar-area-chart-wedges" style={{ transformOrigin: `${Math.round(cx * 100) / 100}px ${Math.round(cy * 100) / 100}px` }} aria-hidden="true">
            {nodes.map((node) => {
                if (node.missing || node.t1 - node.t0 <= 0) return null;
                const outer = radial(node.t1);
                const fit = Math.min(pad, outer * Math.sin(((node.a1 - node.a0) * Math.PI) / 360));
                const d = slicePath({ cx, cy, inner: radial(node.t0), outer, a0: node.a0, a1: node.a1, pad: fit, corner });
                if (!d) return null;
                const tone = toneProps(node.color);
                return (
                    <path
                        key={node.key}
                        d={d}
                        className={cn('eui-polar-area-chart-wedge', tone.className, {
                            'eui-polar-area-chart-wedge-active': activeKey === node.key,
                            'eui-polar-area-chart-wedge-dim': isFocused !== null && !isFocused(node),
                        })}
                        style={tone.style}
                    />
                );
            })}
        </g>
    );
};

const PolarAreaChartWedges = memo(PolarAreaChartWedgesBase);

export { PolarAreaChartWedges };
