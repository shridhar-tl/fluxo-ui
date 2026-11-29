import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './donut-chart-colors';
import type { SliceNode } from './donut-chart-data';
import { slicePath, type Point } from './donut-chart-geometry';
import type { RingRadii } from './donut-chart-layout';

interface DonutChartSlicesProps {
    rings: SliceNode[][];
    radii: RingRadii[];
    cx: number;
    cy: number;
    pad: number;
    corner: number;
    defsId: string;
    gradient: boolean;
    reveal: boolean;
    offsets: Map<string, Point>;
    activeKey: string | null;
    selected: Set<string>;
    related: Set<string> | null;
}

const DonutChartSlicesBase: React.FC<DonutChartSlicesProps> = ({ rings, radii, cx, cy, pad, corner, defsId, gradient, reveal, offsets, activeKey, selected, related }) => (
    <g className="eui-donut-chart-slices" mask={reveal ? `url(#${defsId}-reveal)` : undefined}>
        {rings.map((ring, ringIndex) =>
            ring.map((node, index) => {
                const radius = radii[ringIndex];
                if (!radius) return null;
                const d = slicePath({ cx, cy, inner: radius.inner, outer: radius.outer, a0: node.a0, a1: node.a1, pad, corner });
                if (!d) return null;
                const tone = toneProps(node.color);
                const offset = offsets.get(node.key);
                const style: React.CSSProperties = {
                    ...tone.style,
                    ...(node.shade !== null ? ({ '--eui-donut-chart-mix': `${node.shade}%` } as React.CSSProperties) : null),
                    transform: offset ? `translate(${offset.x}px, ${offset.y}px)` : undefined,
                };
                return (
                    <g
                        key={node.key}
                        className={cn('eui-donut-chart-slice', tone.className, {
                            'eui-donut-chart-slice-shade': node.shade !== null,
                            'eui-donut-chart-slice-active': node.key === activeKey,
                            'eui-donut-chart-slice-selected': selected.has(node.key),
                            'eui-donut-chart-slice-dim': related !== null && !related.has(node.key),
                        })}
                        style={style}
                    >
                        <path className="eui-donut-chart-slice-path" d={d} style={gradient && ringIndex === 0 ? { fill: `url(#${defsId}-g-${index})` } : undefined} />
                    </g>
                );
            }),
        )}
    </g>
);

const DonutChartSlices = memo(DonutChartSlicesBase);

export { DonutChartSlices };
