import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { BandShape, PlotArea, ReferenceShape } from './line-chart-layout';
import { geometryStyle, translateStyle } from './line-chart-paths';
import { estimateTextWidth } from './line-chart-scale';
import type { LineChartLineStyle } from './line-chart-types';

const bandLabelHeight = 18;
const bandLabelFont = 11;

const referenceLineClass = (lineStyle: LineChartLineStyle) =>
    cn('eui-line-chart-reference-line', {
        'eui-line-chart-path-dashed': lineStyle === 'dashed',
        'eui-line-chart-path-dotted': lineStyle === 'dotted',
    });

interface LineChartBandsProps {
    bands: BandShape[];
    xBands: BandShape[];
    plot: PlotArea;
}

const LineChartBandsBase: React.FC<LineChartBandsProps> = ({ bands, xBands, plot }) =>
    bands.length || xBands.length ? (
        <g className="eui-line-chart-bands" aria-hidden="true">
            {bands.map((item) => {
                const tone = toneProps(item.color ?? 'default');
                const w = plot.right - plot.left;
                const h = item.end - item.start;
                return (
                    <g key={item.id} className={cn('eui-line-chart-reference', tone.className)} style={tone.style}>
                        <rect className="eui-line-chart-band" x={plot.left} y={item.start} width={w} height={h} style={geometryStyle(plot.left, item.start, w, h)} />
                        {item.label && h >= bandLabelHeight && (
                            <text className="eui-line-chart-band-label" style={translateStyle(plot.left + 6, item.start + 14)}>
                                {item.label}
                            </text>
                        )}
                    </g>
                );
            })}
            {xBands.map((item) => {
                const tone = toneProps(item.color ?? 'default');
                const w = item.end - item.start;
                const h = plot.bottom - plot.top;
                return (
                    <g key={item.id} className={cn('eui-line-chart-reference', tone.className)} style={tone.style}>
                        <rect className="eui-line-chart-band" x={item.start} y={plot.top} width={w} height={h} style={geometryStyle(item.start, plot.top, w, h)} />
                        {item.label && w >= estimateTextWidth(item.label, bandLabelFont) + 8 && (
                            <text className="eui-line-chart-band-label" textAnchor="middle" style={translateStyle(item.start + w / 2, plot.top - 5)}>
                                {item.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const LineChartBands = memo(LineChartBandsBase);

interface LineChartReferenceLinesProps {
    references: ReferenceShape[];
    xReferences: ReferenceShape[];
    plot: PlotArea;
}

const LineChartReferenceLinesBase: React.FC<LineChartReferenceLinesProps> = ({ references, xReferences, plot }) =>
    references.length || xReferences.length ? (
        <g className="eui-line-chart-references" aria-hidden="true">
            {references.map((reference) => {
                const tone = toneProps(reference.color ?? 'default');
                return (
                    <g key={reference.id} className={cn('eui-line-chart-reference', tone.className)} style={{ ...tone.style, ...translateStyle(plot.left, reference.position) }}>
                        <line className={referenceLineClass(reference.lineStyle)} x1={0} x2={plot.right - plot.left} y1={0} y2={0} />
                        {reference.label && (
                            <text className="eui-line-chart-reference-label" x={plot.right - plot.left - 2} y={-4} textAnchor="end">
                                {reference.label}
                            </text>
                        )}
                    </g>
                );
            })}
            {xReferences.map((reference) => {
                const tone = toneProps(reference.color ?? 'default');
                return (
                    <g key={reference.id} className={cn('eui-line-chart-reference', tone.className)} style={{ ...tone.style, ...translateStyle(reference.position, plot.top) }}>
                        <line className={referenceLineClass(reference.lineStyle)} x1={0} x2={0} y1={0} y2={plot.bottom - plot.top} />
                        {reference.label && (
                            <text className="eui-line-chart-reference-label" x={0} y={-5} textAnchor="middle">
                                {reference.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const LineChartReferenceLines = memo(LineChartReferenceLinesBase);

export { LineChartBands, LineChartReferenceLines };
