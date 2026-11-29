import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './polar-area-chart-colors';
import type { PolarAreaLayout } from './polar-area-chart-layout';
import type { PolarAreaChartGridStyle } from './polar-area-chart-types';

interface PolarAreaChartGridProps {
    layout: PolarAreaLayout;
    showGrid: boolean;
    gridStyle: PolarAreaChartGridStyle;
    showSpokes: boolean;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

const PolarAreaChartGridBase: React.FC<PolarAreaChartGridProps> = ({ layout, showGrid, gridStyle, showSpokes }) => {
    const gridClass = cn('eui-polar-area-chart-grid', { 'eui-polar-area-chart-grid-dashed': gridStyle === 'dashed', 'eui-polar-area-chart-grid-dotted': gridStyle === 'dotted' });
    return (
        <g className="eui-polar-area-chart-grid-layer" aria-hidden="true">
            {showGrid && layout.rings.map((ring, i) => <path key={ring.id} d={ring.d} className={cn(gridClass, { 'eui-polar-area-chart-grid-outer': i === layout.rings.length - 1 })} />)}
            {showSpokes &&
                layout.spokes.map((spoke) => (
                    <line key={spoke.id} className="eui-polar-area-chart-spoke" x1={r2(spoke.from.x)} y1={r2(spoke.from.y)} x2={r2(spoke.to.x)} y2={r2(spoke.to.y)} />
                ))}
        </g>
    );
};

const PolarAreaChartOverlayBase: React.FC<{ layout: PolarAreaLayout; activePosition: number | null; showValues: boolean }> = ({ layout, activePosition, showValues }) => (
    <g className="eui-polar-area-chart-overlay" aria-hidden="true">
        {layout.references.map((ref) => {
            const tone = toneProps(ref.color);
            return (
                <g key={ref.id} className={cn('eui-polar-area-chart-reference', tone.className)} style={tone.style}>
                    <path
                        d={ref.d}
                        className={cn('eui-polar-area-chart-reference-line', {
                            'eui-polar-area-chart-reference-dashed': ref.lineStyle === 'dashed',
                            'eui-polar-area-chart-reference-dotted': ref.lineStyle === 'dotted',
                        })}
                    />
                    {ref.label && (
                        <text className="eui-polar-area-chart-reference-label" x={r2(ref.label.x)} y={r2(ref.label.y)} textAnchor="middle" dominantBaseline="central">
                            {ref.label.text}
                        </text>
                    )}
                </g>
            );
        })}
        {layout.rings.map((ring) =>
            ring.label ? (
                <text key={`tick-${ring.id}`} className="eui-polar-area-chart-tick" x={r2(ring.label.x)} y={r2(ring.label.y)} dominantBaseline="central">
                    {ring.label.text}
                </text>
            ) : null,
        )}
        {layout.categoryLabels.map((label) => {
            const shown = label.lines.map((line) => line.text).join(' ');
            return (
                <text
                    key={`category-${label.position}`}
                    className={cn('eui-polar-area-chart-category', { 'eui-polar-area-chart-category-active': activePosition === label.position })}
                    textAnchor={label.anchor}
                    dominantBaseline="central"
                >
                    {shown !== label.full && <title>{label.full}</title>}
                    {label.lines.map((line, i) => (
                        <tspan key={i} x={r2(label.x)} y={r2(line.y)}>
                            {line.text}
                        </tspan>
                    ))}
                </text>
            );
        })}
        {showValues &&
            layout.valueLabels.map((label) => (
                <text key={label.id} className="eui-polar-area-chart-value" x={r2(label.x)} y={r2(label.y)} textAnchor="middle" dominantBaseline="central">
                    {label.text}
                </text>
            ))}
    </g>
);

const PolarAreaChartGrid = memo(PolarAreaChartGridBase);
const PolarAreaChartOverlay = memo(PolarAreaChartOverlayBase);

export { PolarAreaChartGrid, PolarAreaChartOverlay };
