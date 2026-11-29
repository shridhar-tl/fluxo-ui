import React, { memo } from 'react';

import cn from 'classnames';

import { toneProps } from './bar-chart-colors';
import type { BarShape, CategoryShape, TrackShape } from './bar-chart-layout';
import { geometryStyle, pathStyle } from './bar-chart-paths';

interface BarChartBarsProps {
    bars: BarShape[];
    categories: CategoryShape[];
    tracks: TrackShape[];
    byCategory: boolean;
    activeBar: number | null;
    activeCategory: number | null;
    highlightSeries: string | null;
    dimOnHover: boolean;
    vertical: boolean;
    clipId: string;
    defsId: string;
    gradient: boolean;
    borderWidth: number;
    borderColor: string | undefined;
    onHoverCategory: (index: number) => void;
    onSelectBar: (index: number) => void;
    onSelectCategory: (index: number) => void;
}

const gradientDirection = (bar: BarShape, vertical: boolean) => (vertical ? (bar.positive ? 'up' : 'down') : bar.positive ? 'right' : 'left');

const BarChartBarsBase: React.FC<BarChartBarsProps> = ({
    bars,
    categories,
    tracks,
    byCategory,
    activeBar,
    activeCategory,
    highlightSeries,
    dimOnHover,
    vertical,
    clipId,
    defsId,
    gradient,
    borderWidth,
    borderColor,
    onHoverCategory,
    onSelectBar,
    onSelectCategory,
}) => {
    const anyActive = dimOnHover && (activeBar !== null || activeCategory !== null);
    const borderStyle = borderWidth > 0 ? { strokeWidth: borderWidth, stroke: borderColor ?? 'var(--eui-bg)' } : null;
    return (
        <>
            <g className="eui-bar-chart-bands">
                {categories.map((category, index) =>
                    byCategory ? (
                        <rect
                            key={`${category.id}-band`}
                            className={cn('eui-bar-chart-band', { 'eui-bar-chart-band-active': activeCategory === index })}
                            x={category.band.x}
                            y={category.band.y}
                            width={Math.max(0, category.band.width)}
                            height={Math.max(0, category.band.height)}
                            style={geometryStyle(category.band.x, category.band.y, category.band.width, category.band.height)}
                            onPointerEnter={() => onHoverCategory(index)}
                            onPointerDown={() => onHoverCategory(index)}
                            onClick={() => onSelectCategory(index)}
                        />
                    ) : null,
                )}
            </g>
            {tracks.length > 0 && (
                <g className="eui-bar-chart-tracks" aria-hidden="true">
                    {tracks.map((track) => (
                        <path key={track.id} d={track.path} className="eui-bar-chart-track" style={pathStyle(track.path)} />
                    ))}
                </g>
            )}
            <g className="eui-bar-chart-bars" clipPath={`url(#${clipId})`}>
                {bars.map((bar, index) => {
                    if (bar.kind !== 'bar' || !bar.path) return null;
                    const tone = toneProps(bar.color);
                    const active = byCategory ? activeCategory === bar.datumIndex : activeBar === index;
                    const dimmed = (anyActive && !active) || (highlightSeries !== null && highlightSeries !== bar.seriesKey);
                    const overlayClass = cn('eui-bar-chart-bar-overlay', { 'eui-bar-chart-bar-negative': !bar.positive, 'eui-bar-chart-bar-dim': dimmed });
                    const shape = pathStyle(bar.path);
                    const style = { ...tone.style, ...borderStyle, ...shape, fillOpacity: bar.opacity < 1 ? bar.opacity : undefined };
                    return (
                        <React.Fragment key={bar.id}>
                            <path
                                d={bar.path}
                                className={cn('eui-bar-chart-bar', tone.className, {
                                    'eui-bar-chart-bar-negative': !bar.positive,
                                    'eui-bar-chart-bar-active': active,
                                    'eui-bar-chart-bar-dim': dimmed,
                                    'eui-bar-chart-bar-clipped': bar.clipped !== null,
                                })}
                                style={style}
                                onPointerEnter={byCategory ? () => onHoverCategory(bar.datumIndex) : undefined}
                                onClick={byCategory ? () => onSelectBar(index) : undefined}
                            />
                            {gradient && <path d={bar.path} className={overlayClass} style={shape} fill={`url(#${defsId}-g-${gradientDirection(bar, vertical)})`} />}
                            {bar.pattern !== 'none' && <path d={bar.path} className={overlayClass} style={shape} fill={`url(#${defsId}-p-${bar.pattern})`} />}
                        </React.Fragment>
                    );
                })}
                {bars.map((bar) => (bar.breakPath ? <path key={`${bar.id}-b`} d={bar.breakPath} className="eui-bar-chart-break" /> : null))}
            </g>
        </>
    );
};

const BarChartBars = memo(BarChartBarsBase);

export { BarChartBars };
