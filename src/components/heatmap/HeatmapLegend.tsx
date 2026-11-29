import React from 'react';

import cn from 'classnames';

import { emptyLevel } from './heatmap-model';
import type { HeatmapScale } from './heatmap-scale';

interface HeatmapLegendProps {
    scale: HeatmapScale;
    mode: 'gradient' | 'steps';
    vertical: boolean;
    title?: string;
    labels?: [string, string];
    format: (value: number) => string;
    valueLabel?: string;
    showEmpty: boolean;
    emptyLabel: string;
    interactive: boolean;
    activeLevel: number | null;
    onHoverLevel: (level: number | null) => void;
    onToggleLevel: (level: number) => void;
}

const HeatmapLegend: React.FC<HeatmapLegendProps> = ({
    scale,
    mode,
    vertical,
    title,
    labels,
    format,
    valueLabel,
    showEmpty,
    emptyLabel,
    interactive,
    activeLevel,
    onHoverLevel,
    onToggleLevel,
}) => {
    const unit = valueLabel ? ` ${valueLabel}` : '';
    const lowLabel = labels?.[0] ?? format(scale.min);
    const highLabel = labels?.[1] ?? format(scale.max);
    const swatchLevels = Array.from({ length: scale.buckets }, (_, i) => i);
    const orderedLevels = vertical ? [...swatchLevels].reverse() : swatchLevels;

    const renderSwatch = (level: number) => {
        const isEmptySwatch = level === emptyLevel;
        const background = isEmptySwatch ? undefined : scale.color(scale.buckets === 1 ? 1 : level / (scale.buckets - 1)).color;
        const [from, to] = isEmptySwatch ? [0, 0] : scale.bucketRange(level);
        const description = isEmptySwatch ? emptyLabel : from === to ? `${format(from)}${unit}` : `${format(from)} – ${format(to)}${unit}`;
        const swatchClass = cn('eui-heatmap-legend-swatch', {
            'eui-heatmap-legend-swatch-empty': isEmptySwatch,
            'eui-heatmap-legend-swatch-active': activeLevel === level,
        });
        if (!interactive) {
            return <span key={level} className={swatchClass} style={background ? { backgroundColor: background } : undefined} title={description} />;
        }
        return (
            <button
                key={level}
                type="button"
                className={swatchClass}
                style={background ? { backgroundColor: background } : undefined}
                title={description}
                aria-label={`Highlight ${description}`}
                aria-pressed={activeLevel === level}
                onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') onHoverLevel(level);
                }}
                onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') onHoverLevel(null);
                }}
                onClick={() => onToggleLevel(level)}
            />
        );
    };

    const body =
        mode === 'steps' ? (
            <div className="eui-heatmap-legend-steps" role={interactive ? 'group' : undefined} aria-label={interactive ? (title ?? 'Legend') : undefined}>
                <span className="eui-heatmap-legend-label">{vertical ? highLabel : lowLabel}</span>
                <div className="eui-heatmap-legend-swatches">
                    {showEmpty && !vertical && renderSwatch(emptyLevel)}
                    {orderedLevels.map(renderSwatch)}
                    {showEmpty && vertical && renderSwatch(emptyLevel)}
                </div>
                <span className="eui-heatmap-legend-label">{vertical ? lowLabel : highLabel}</span>
            </div>
        ) : (
            <div className="eui-heatmap-legend-gradient">
                <span
                    className="eui-heatmap-legend-bar"
                    style={{ backgroundImage: `linear-gradient(${vertical ? 'to top' : 'to right'}, ${scale.gradientStops()})` }}
                    aria-hidden="true"
                />
                <div className="eui-heatmap-legend-ticks">
                    <span>{vertical ? highLabel : lowLabel}</span>
                    {scale.center !== undefined && !labels && <span>{format(scale.center)}</span>}
                    <span>{vertical ? lowLabel : highLabel}</span>
                </div>
                {showEmpty && (
                    <span className="eui-heatmap-legend-empty-item">
                        <span className="eui-heatmap-legend-swatch eui-heatmap-legend-swatch-empty" aria-hidden="true" />
                        {emptyLabel}
                    </span>
                )}
            </div>
        );

    return (
        <div
            className={cn('eui-heatmap-legend', `eui-heatmap-legend-${mode}-mode`, { 'eui-heatmap-legend-vertical': vertical })}
            aria-label={mode === 'gradient' ? `${title ? `${title}: ` : ''}color scale from ${lowLabel} to ${highLabel}${unit}` : undefined}
            role={mode === 'gradient' ? 'img' : undefined}
        >
            {title && <span className="eui-heatmap-legend-title">{title}</span>}
            {body}
        </div>
    );
};

export { HeatmapLegend };
