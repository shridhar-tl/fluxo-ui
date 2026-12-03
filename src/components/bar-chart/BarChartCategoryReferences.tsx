import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { CategoryReferenceShape, PlotArea } from './bar-chart-layout';

interface BarChartCategoryReferenceLinesProps {
    references: CategoryReferenceShape[];
    plot: PlotArea;
    vertical: boolean;
}

const BarChartCategoryReferenceLinesBase: React.FC<BarChartCategoryReferenceLinesProps> = ({ references, plot, vertical }) =>
    references.length ? (
        <g className="eui-bar-chart-references eui-bar-chart-category-references">
            {references.map((reference) => {
                const tone = toneProps(reference.color ?? 'default');
                const lineClass = cn('eui-bar-chart-reference-line', { 'eui-bar-chart-reference-dashed': reference.dashed });
                return (
                    <g key={reference.id} className={cn('eui-bar-chart-reference', tone.className)} style={tone.style}>
                        {vertical ? (
                            <line className={lineClass} x1={reference.position} x2={reference.position} y1={plot.top} y2={plot.bottom} />
                        ) : (
                            <line className={lineClass} x1={plot.left} x2={plot.right} y1={reference.position} y2={reference.position} />
                        )}
                        {reference.label && (
                            <text className="eui-bar-chart-reference-label" x={reference.labelX} y={reference.labelY} textAnchor={reference.labelAnchor}>
                                {reference.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </g>
    ) : null;

const BarChartCategoryReferenceLines = memo(BarChartCategoryReferenceLinesBase);

export { BarChartCategoryReferenceLines };
