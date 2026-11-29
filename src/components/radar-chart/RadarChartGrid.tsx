import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './radar-chart-colors';
import type { RadarLayout } from './radar-chart-layout';
import { pathStyle, r2 } from './radar-chart-paths';
import type { RadarChartGridStyle } from './radar-chart-types';

interface RadarChartGridProps {
    layout: RadarLayout;
    showGrid: boolean;
    gridStyle: RadarChartGridStyle;
    showSpokes: boolean;
    activeAxis: number | null;
}

const RadarChartGridBase: React.FC<RadarChartGridProps> = ({ layout, showGrid, gridStyle, showSpokes, activeAxis }) => {
    const { cx, cy, rings, spokes } = layout;
    const gridClass = cn('eui-radar-chart-grid', { 'eui-radar-chart-grid-dashed': gridStyle === 'dashed', 'eui-radar-chart-grid-dotted': gridStyle === 'dotted' });
    return (
        <g className="eui-radar-chart-grid-layer" aria-hidden="true">
            {showGrid && rings.map((ring, i) => <path key={ring.id} d={ring.d} style={pathStyle(ring.d)} className={cn(gridClass, { 'eui-radar-chart-grid-outer': i === rings.length - 1 })} />)}
            {showSpokes &&
                spokes.map((spoke, i) => (
                    <line
                        key={`spoke-${i}`}
                        className={cn('eui-radar-chart-spoke', { 'eui-radar-chart-spoke-active': activeAxis === i })}
                        x1={r2(cx)}
                        y1={r2(cy)}
                        x2={r2(spoke.x)}
                        y2={r2(spoke.y)}
                    />
                ))}
            {!showSpokes && activeAxis !== null && spokes[activeAxis] && (
                <line className="eui-radar-chart-spoke eui-radar-chart-spoke-active" x1={r2(cx)} y1={r2(cy)} x2={r2(spokes[activeAxis].x)} y2={r2(spokes[activeAxis].y)} />
            )}
        </g>
    );
};

const RadarChartReferencesBase: React.FC<{ layout: RadarLayout }> = ({ layout }) => {
    if (!layout.references.length) return null;
    return (
        <g className="eui-radar-chart-references" aria-hidden="true">
            {layout.references.map((ref) => {
                const tone = toneProps(ref.color);
                return (
                    <g key={ref.id} className={cn('eui-radar-chart-reference', tone.className)} style={tone.style}>
                        <path
                            d={ref.d}
                            style={pathStyle(ref.d)}
                            className={cn('eui-radar-chart-reference-line', {
                                'eui-radar-chart-reference-dashed': ref.lineStyle === 'dashed',
                                'eui-radar-chart-reference-dotted': ref.lineStyle === 'dotted',
                            })}
                        />
                        {ref.label && (
                            <text className="eui-radar-chart-reference-label" x={r2(ref.label.x)} y={r2(ref.label.y)} textAnchor="middle" dominantBaseline="middle">
                                {ref.label.text}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    );
};

const RadarChartAxisLabelsBase: React.FC<{ layout: RadarLayout; activeAxis: number | null }> = ({ layout, activeAxis }) => (
    <g className="eui-radar-chart-axis-labels" aria-hidden="true">
        {layout.rings.map((ring) =>
            ring.label ? (
                <text key={`tick-${ring.id}`} className="eui-radar-chart-tick" x={r2(ring.label.x)} y={r2(ring.label.y)} dominantBaseline="middle">
                    {ring.label.text}
                </text>
            ) : null,
        )}
        {layout.axisLabels.map((label) => {
            const shown = label.lines.map((line) => line.text).join(' ');
            return (
                <text
                    key={`axis-${label.index}`}
                    className={cn('eui-radar-chart-axis-label', { 'eui-radar-chart-axis-label-active': activeAxis === label.index })}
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
    </g>
);

const RadarChartGrid = memo(RadarChartGridBase);
const RadarChartReferences = memo(RadarChartReferencesBase);
const RadarChartAxisLabels = memo(RadarChartAxisLabelsBase);

export { RadarChartAxisLabels, RadarChartGrid, RadarChartReferences };
