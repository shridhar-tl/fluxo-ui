import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './scatter-chart-colors';
import type { BandShape, PlotArea, ReferenceShape } from './scatter-chart-layout';
import { geometryStyle, translateStyle } from './scatter-chart-paths';
import { estimateTextWidth } from './scatter-chart-scale';
import type { ScatterChartLineStyle } from './scatter-chart-types';

const bandLabelHeight = 18;
const bandLabelFont = 11;

const referenceLineClass = (lineStyle: ScatterChartLineStyle) =>
    cn('eui-scatter-chart-reference-line', {
        'eui-scatter-chart-path-dashed': lineStyle === 'dashed',
        'eui-scatter-chart-path-dotted': lineStyle === 'dotted',
    });

interface ScatterChartBandsProps {
    bands: BandShape[];
    xBands: BandShape[];
    plot: PlotArea;
}

const ScatterChartBandsBase: React.FC<ScatterChartBandsProps> = ({ bands, xBands, plot }) =>
    bands.length || xBands.length ? (
        <g className="eui-scatter-chart-bands" aria-hidden="true">
            {bands.map((item) => {
                const tone = toneProps(item.color ?? 'default');
                const w = plot.right - plot.left;
                const h = item.end - item.start;
                return (
                    <g key={item.id} className={cn('eui-scatter-chart-reference', tone.className)} style={tone.style}>
                        <rect className="eui-scatter-chart-band" x={plot.left} y={item.start} width={w} height={h} style={geometryStyle(plot.left, item.start, w, h)} />
                        {item.label && h >= bandLabelHeight && (
                            <text className="eui-scatter-chart-band-label" style={translateStyle(plot.left + 6, item.start + 14)}>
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
                    <g key={item.id} className={cn('eui-scatter-chart-reference', tone.className)} style={tone.style}>
                        <rect className="eui-scatter-chart-band" x={item.start} y={plot.top} width={w} height={h} style={geometryStyle(item.start, plot.top, w, h)} />
                        {item.label && w >= estimateTextWidth(item.label, bandLabelFont) + 8 && (
                            <text className="eui-scatter-chart-band-label" textAnchor="middle" style={translateStyle(item.start + w / 2, plot.top - 5)}>
                                {item.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const ScatterChartBands = memo(ScatterChartBandsBase);

interface ScatterChartReferenceLinesProps {
    references: ReferenceShape[];
    xReferences: ReferenceShape[];
    plot: PlotArea;
}

const ScatterChartReferenceLinesBase: React.FC<ScatterChartReferenceLinesProps> = ({ references, xReferences, plot }) =>
    references.length || xReferences.length ? (
        <g className="eui-scatter-chart-references" aria-hidden="true">
            {references.map((reference) => {
                const tone = toneProps(reference.color ?? 'default');
                return (
                    <g key={reference.id} className={cn('eui-scatter-chart-reference', tone.className)} style={{ ...tone.style, ...translateStyle(plot.left, reference.position) }}>
                        <line className={referenceLineClass(reference.lineStyle)} x1={0} x2={plot.right - plot.left} y1={0} y2={0} />
                        {reference.label && (
                            <text className="eui-scatter-chart-reference-label" x={plot.right - plot.left - 2} y={-4} textAnchor="end">
                                {reference.label}
                            </text>
                        )}
                    </g>
                );
            })}
            {xReferences.map((reference) => {
                const tone = toneProps(reference.color ?? 'default');
                return (
                    <g key={reference.id} className={cn('eui-scatter-chart-reference', tone.className)} style={{ ...tone.style, ...translateStyle(reference.position, plot.top) }}>
                        <line className={referenceLineClass(reference.lineStyle)} x1={0} x2={0} y1={0} y2={plot.bottom - plot.top} />
                        {reference.label && (
                            <text className="eui-scatter-chart-reference-label" x={0} y={-5} textAnchor="middle">
                                {reference.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const ScatterChartReferenceLines = memo(ScatterChartReferenceLinesBase);

export { ScatterChartBands, ScatterChartReferenceLines };
