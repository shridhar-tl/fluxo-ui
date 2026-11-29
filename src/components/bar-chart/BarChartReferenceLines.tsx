import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BandShape, PlotArea, ReferenceShape } from './bar-chart-layout';
import { geometryStyle, translateStyle } from './bar-chart-paths';
import { estimateTextWidth } from './bar-chart-scale';

interface BarChartReferenceLinesProps {
    references: ReferenceShape[];
    plot: PlotArea;
    vertical: boolean;
}

const BarChartReferenceLinesBase: React.FC<BarChartReferenceLinesProps> = ({ references, plot, vertical }) => (
    <g className="eui-bar-chart-references">
        {references.map((reference) => {
            const tone = toneProps(reference.color ?? 'default');
            const lineClass = cn('eui-bar-chart-reference-line', { 'eui-bar-chart-reference-dashed': reference.dashed });
            return (
                <g
                    key={reference.id}
                    className={cn('eui-bar-chart-reference', tone.className)}
                    style={{ ...tone.style, ...(vertical ? translateStyle(plot.left, reference.position) : translateStyle(reference.position, plot.top)) }}
                >
                    {vertical ? (
                        <line className={lineClass} x1={0} x2={plot.right - plot.left} y1={0} y2={0} />
                    ) : (
                        <line className={lineClass} x1={0} x2={0} y1={0} y2={plot.bottom - plot.top} />
                    )}
                    {reference.label &&
                        (vertical ? (
                            <text className="eui-bar-chart-reference-label" x={plot.right - plot.left - 2} y={-4} textAnchor="end">
                                {reference.label}
                            </text>
                        ) : (
                            <text className="eui-bar-chart-reference-label" x={0} y={-4} textAnchor="middle">
                                {reference.label}
                            </text>
                        ))}
                </g>
            );
        })}
    </g>
);

const BarChartReferenceLines = memo(BarChartReferenceLinesBase);

export { BarChartReferenceLines };

const bandLabelHeight = 18;
const bandLabelFont = 11;

interface BarChartReferenceBandsProps {
    bands: BandShape[];
    plot: PlotArea;
    vertical: boolean;
}

const BarChartReferenceBandsBase: React.FC<BarChartReferenceBandsProps> = ({ bands, plot, vertical }) =>
    bands.length ? (
        <g className="eui-bar-chart-reference-bands" aria-hidden="true">
            {bands.map((item) => {
                const tone = toneProps(item.color ?? 'default');
                const x = vertical ? plot.left : item.start;
                const y = vertical ? item.start : plot.top;
                const w = vertical ? plot.right - plot.left : item.end - item.start;
                const h = vertical ? item.end - item.start : plot.bottom - plot.top;
                return (
                    <g key={item.id} className={cn('eui-bar-chart-reference', tone.className)} style={tone.style}>
                        <rect className="eui-bar-chart-reference-band" x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} style={geometryStyle(x, y, w, h)} />
                        {item.label && (vertical ? h >= bandLabelHeight : w >= estimateTextWidth(item.label, bandLabelFont) + 12) && (
                            <text className="eui-bar-chart-reference-band-label" style={translateStyle(x + 6, y + 14)}>
                                {item.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const BarChartReferenceBands = memo(BarChartReferenceBandsBase);

export { BarChartReferenceBands };
