import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';

import cn from 'classnames';

import { toneProps } from './line-chart-colors';
import type { PlottedSeries, PreparedData } from './line-chart-data';
import { linePath, pathStyle, type Point } from './line-chart-paths';
import { downsampleIndices } from './line-chart-sampling';
import type { LineChartColor } from './line-chart-types';

interface LineChartNavigatorProps {
    prepared: PreparedData;
    plotted: PlottedSeries[];
    colors: LineChartColor[];
    width: number;
    left: number;
    right: number;
    height: number;
    fullFrom: number;
    fullTo: number;
    windowFrom: number;
    windowTo: number;
    minSpan: number;
    step: number;
    formatValue: (value: number) => string;
    onChange: (from: number, to: number) => void;
}

type DragMode = 'move' | 'left' | 'right' | 'brush';

interface DragState {
    mode: DragMode;
    startX: number;
    from: number;
    to: number;
    pointerId: number;
}

const handleHit = 44;
const handleInset = 10;
const pad = 4;

const buildOverview = (prepared: PreparedData, plotted: PlottedSeries[], left: number, right: number, height: number, fullFrom: number, fullTo: number) => {
    const { xs } = prepared;
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    plotted.forEach((s) => {
        for (let i = 0; i < xs.length; i++) {
            const v = s.upper[i];
            if (Number.isNaN(v) || (!s.lower && Number.isNaN(s.prepared.values[i]))) continue;
            if (v < min) min = v;
            if (v > max) max = v;
        }
    });
    if (!(max >= min)) return [];
    if (max === min) {
        max += 1;
        min -= 1;
    }
    const span = fullTo - fullFrom || 1;
    const threshold = Math.max(32, Math.round((right - left) * 1.5));
    return plotted.map((s) => {
        const indices: number[] = [];
        for (let i = 0; i < xs.length; i++) if (!Number.isNaN(s.upper[i]) && (s.lower || !Number.isNaN(s.prepared.values[i]))) indices.push(i);
        const sampled = downsampleIndices(indices, xs, s.upper, threshold);
        const points: Point[] = sampled.map((i) => ({
            x: left + ((xs[i] - fullFrom) / span) * (right - left),
            y: pad + (1 - (s.upper[i] - min) / (max - min)) * (height - pad * 2),
        }));
        return linePath(points, 'linear');
    });
};

const LineChartNavigatorBase: React.FC<LineChartNavigatorProps> = ({
    prepared,
    plotted,
    colors,
    width,
    left,
    right,
    height,
    fullFrom,
    fullTo,
    windowFrom,
    windowTo,
    minSpan,
    step,
    formatValue,
    onChange,
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const dragRef = useRef<DragState | null>(null);
    const frameRef = useRef(0);
    const pendingRef = useRef<{ from: number; to: number } | null>(null);
    const fullSpan = fullTo - fullFrom || 1;
    const plotWidth = Math.max(1, right - left);
    const toPixel = (value: number) => left + ((value - fullFrom) / fullSpan) * plotWidth;
    const toValue = (pixel: number) => fullFrom + ((pixel - left) / plotWidth) * fullSpan;
    const x0 = toPixel(windowFrom);
    const x1 = toPixel(windowTo);

    const paths = useMemo(() => buildOverview(prepared, plotted, left, right, height, fullFrom, fullTo), [prepared, plotted, left, right, height, fullFrom, fullTo]);

    useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

    const emit = useCallback(
        (from: number, to: number) => {
            let a = Math.min(from, to);
            let b = Math.max(from, to);
            if (b - a < minSpan) {
                const center = (a + b) / 2;
                a = center - minSpan / 2;
                b = center + minSpan / 2;
            }
            if (a < fullFrom) {
                b += fullFrom - a;
                a = fullFrom;
            }
            if (b > fullTo) {
                a -= b - fullTo;
                b = fullTo;
            }
            pendingRef.current = { from: Math.max(fullFrom, a), to: Math.min(fullTo, b) };
            cancelAnimationFrame(frameRef.current);
            frameRef.current = requestAnimationFrame(() => {
                const pending = pendingRef.current;
                if (pending) onChange(pending.from, pending.to);
            });
        },
        [minSpan, fullFrom, fullTo, onChange],
    );

    const localX = (clientX: number) => clientX - (svgRef.current?.getBoundingClientRect().left ?? 0);

    const startDrag = (event: React.PointerEvent<SVGElement>, mode: DragMode) => {
        if (event.button !== 0) return;
        event.stopPropagation();
        event.preventDefault();
        svgRef.current?.setPointerCapture(event.pointerId);
        dragRef.current = { mode, startX: localX(event.clientX), from: windowFrom, to: windowTo, pointerId: event.pointerId };
    };

    const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const x = localX(event.clientX);
        const delta = ((x - drag.startX) / plotWidth) * fullSpan;
        if (drag.mode === 'move') {
            const span = drag.to - drag.from;
            const from = Math.max(fullFrom, Math.min(fullTo - span, drag.from + delta));
            emit(from, from + span);
        } else if (drag.mode === 'left') emit(Math.min(drag.from + delta, drag.to - minSpan), drag.to);
        else if (drag.mode === 'right') emit(drag.from, Math.max(drag.to + delta, drag.from + minSpan));
        else if (Math.abs(x - drag.startX) > 3) emit(toValue(drag.startX), toValue(x));
    };

    const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId);
        if (drag.mode === 'brush' && Math.abs(localX(event.clientX) - drag.startX) <= 3) {
            const span = windowTo - windowFrom;
            const center = toValue(drag.startX);
            emit(center - span / 2, center + span / 2);
        }
    };

    const keyHandler = (mode: 'left' | 'right' | 'move') => (event: React.KeyboardEvent<SVGElement>) => {
        const big = step * 10;
        const deltas: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -big, PageUp: big };
        let delta = deltas[event.key];
        if (event.shiftKey && delta !== undefined) delta *= 10;
        const span = windowTo - windowFrom;
        if (event.key === 'Home') delta = mode === 'right' ? windowFrom + minSpan - windowTo : fullFrom - windowFrom;
        if (event.key === 'End') delta = mode === 'left' ? windowTo - minSpan - windowFrom : fullTo - windowTo;
        if (delta === undefined) return;
        event.preventDefault();
        if (mode === 'move') {
            const from = Math.max(fullFrom, Math.min(fullTo - span, windowFrom + delta));
            emit(from, from + span);
        } else if (mode === 'left') emit(Math.max(fullFrom, Math.min(windowFrom + delta, windowTo - minSpan)), windowTo);
        else emit(windowFrom, Math.min(fullTo, Math.max(windowTo + delta, windowFrom + minSpan)));
    };

    const valueText = `${formatValue(windowFrom)} to ${formatValue(windowTo)}`;

    return (
        <div className="eui-line-chart-navigator" style={{ height: `${height}px` }}>
            <svg
                ref={svgRef}
                className="eui-line-chart-navigator-svg"
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                onPointerDown={(event) => startDrag(event, 'brush')}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
            >
                <rect className="eui-line-chart-navigator-bg" x={left} y={0} width={plotWidth} height={height} rx={4} />
                <g aria-hidden="true">
                    {paths.map((d, index) => {
                        const tone = toneProps(colors[index] ?? 'primary');
                        return <path key={plotted[index]?.prepared.series.key ?? index} d={d} className={cn('eui-line-chart-navigator-line', tone.className)} style={{ ...tone.style, ...pathStyle(d) }} />;
                    })}
                </g>
                <rect className="eui-line-chart-navigator-mask" x={left} y={0} width={Math.max(0, x0 - left)} height={height} />
                <rect className="eui-line-chart-navigator-mask" x={x1} y={0} width={Math.max(0, right - x1)} height={height} />
                <rect
                    className="eui-line-chart-navigator-window"
                    x={x0}
                    y={0.5}
                    width={Math.max(1, x1 - x0)}
                    height={height - 1}
                    tabIndex={0}
                    role="slider"
                    aria-label="Visible range position"
                    aria-valuemin={fullFrom}
                    aria-valuemax={fullTo}
                    aria-valuenow={windowFrom}
                    aria-valuetext={valueText}
                    onPointerDown={(event) => startDrag(event, 'move')}
                    onKeyDown={keyHandler('move')}
                />
                {(['left', 'right'] as const).map((side) => {
                    const x = side === 'left' ? x0 : x1;
                    const hitX = side === 'left' ? x - handleHit + handleInset : x - handleInset;
                    return (
                        <g key={side} className="eui-line-chart-navigator-handle">
                            <rect
                                className="eui-line-chart-navigator-hit"
                                x={hitX}
                                y={0}
                                width={handleHit}
                                height={height}
                                tabIndex={0}
                                role="slider"
                                aria-label={side === 'left' ? 'Visible range start' : 'Visible range end'}
                                aria-valuemin={fullFrom}
                                aria-valuemax={fullTo}
                                aria-valuenow={side === 'left' ? windowFrom : windowTo}
                                aria-valuetext={formatValue(side === 'left' ? windowFrom : windowTo)}
                                onPointerDown={(event) => startDrag(event, side)}
                                onKeyDown={keyHandler(side)}
                            />
                            <rect className="eui-line-chart-navigator-grip" x={x - 4} y={height / 2 - 10} width={8} height={20} rx={3} aria-hidden="true" />
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

const LineChartNavigator = memo(LineChartNavigatorBase);

export { LineChartNavigator };
