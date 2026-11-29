import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './radar-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import { cssColor, paletteColor } from './radar-chart-colors';
import { createNumberFormatter, createTickFormatter } from './radar-chart-format';
import { buildRadarLayout, nearestAxis, type RadarLayout, type ResolvedSeriesStyle } from './radar-chart-layout';
import { r2 } from './radar-chart-paths';
import type { RadarChartAxisInfo, RadarChartDatum, RadarChartPointInfo, RadarChartProps, RadarChartReferenceRing } from './radar-chart-types';
import { RadarChartDataTable } from './RadarChartDataTable';
import { RadarChartAxisLabels, RadarChartGrid, RadarChartReferences } from './RadarChartGrid';
import { RadarChartLegend, type RadarChartLegendItem } from './RadarChartLegend';
import { RadarChartActive, RadarChartSeriesLayer } from './RadarChartSeries';
import { RadarChartSkeleton } from './RadarChartSkeleton';
import { RadarChartTooltip, type TooltipPointer } from './RadarChartTooltip';
import { RadarChartTooltipContent, type TooltipRow } from './RadarChartTooltipContent';
import { useRadarChartWidth } from './use-radar-chart-width';

const noKeys: string[] = [];
const noReferenceRings: RadarChartReferenceRing[] = [];
const missingText = 'No data';
const axisHint = 'Use the left and right arrow keys to move between axes and Home and End to go to the first or last axis.';
const seriesHint = ' Use the up and down arrow keys to move between series on the current axis.';
const clickHint = ' Press Enter to select.';
const defaultDuration = 700;
const hitSlack = 24;

interface ActiveState {
    axis: number;
    seriesPos: number | null;
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

const RadarChart = forwardRef<HTMLDivElement, RadarChartProps>(
    (
        {
            data,
            series,
            height,
            shape = 'polygon',
            curve = 'linear',
            startAngle = 0,
            scaleMode = 'shared',
            min,
            max,
            tickCount = 4,
            missingValues = 'skip',
            showGrid = true,
            gridStyle = 'solid',
            showSpokes = true,
            showTickLabels = true,
            showAxisLabels = true,
            axisLabelFontSize = 12,
            axisLabelMaxWidth = 120,
            tickFontSize = 10,
            gridColor,
            axisColor,
            valueLabelColor,
            fill = true,
            fillOpacity = 0.2,
            lineWidth = 2,
            lineStyle = 'solid',
            markers = 'always',
            markerShape = 'circle',
            markerSize = 6,
            valueLabels = false,
            valueLabelFontSize = 11,
            referenceRings = noReferenceRings,
            showLegend,
            legendPosition = 'bottom',
            legendToggleable,
            hiddenSeries,
            defaultHiddenSeries = noKeys,
            onHiddenSeriesChange,
            highlightOnLegendHover = true,
            dimOnHover = true,
            tooltipMode = 'axis',
            tooltipFollowPointer = false,
            locale = 'en-US',
            formatValue,
            formatLabel,
            formatTick,
            formatAxisLabel,
            renderTooltip,
            onPointClick,
            onAxisClick,
            onHover,
            loading = false,
            emptyMessage = 'No data to display',
            animate = true,
            animationDuration,
            initialWidth,
            ariaLabel,
            className,
            style,
            ...rest
        },
        ref,
    ) => {
        const rootRef = useRef<HTMLDivElement | null>(null);
        const [plotElement, setPlotElement] = useState<HTMLDivElement | null>(null);
        const [svgElement, setSvgElement] = useState<SVGSVGElement | null>(null);
        const [innerHidden, setInnerHidden] = useState<string[]>(defaultHiddenSeries);
        const [active, setActiveState] = useState<ActiveState | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const width = useRadarChartWidth(plotElement, initialWidth);
        const uid = useStableId();
        const baseId = `eui-radar-chart-${uid}`;
        const tooltipId = `${baseId}-tip`;
        const hintId = `${baseId}-hint`;
        const hidden = hiddenSeries ?? innerHidden;
        const pointMode = tooltipMode === 'point';
        const duration = Math.max(0, animationDuration ?? defaultDuration);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const setActive = useCallback((next: ActiveState | null) => {
            setActiveState((prev) => (prev === next || (prev && next && prev.axis === next.axis && prev.seriesPos === next.seriesPos) ? prev : next));
        }, []);

        const styles = useMemo<ResolvedSeriesStyle[]>(
            () =>
                series
                    .map((s, index) => ({
                        series: s,
                        index,
                        color: s.color ?? paletteColor(index),
                        fill: s.fill ?? fill,
                        fillOpacity: clamp(s.fillOpacity ?? fillOpacity, 0, 1),
                        lineWidth: Math.max(0, s.lineWidth ?? lineWidth),
                        lineStyle: s.lineStyle ?? lineStyle,
                        curve: s.curve ?? curve,
                        marker: s.marker ?? markerShape,
                        markerSize: Math.max(2, s.markerSize ?? markerSize),
                        valueLabels: s.valueLabels ?? valueLabels,
                    }))
                    .filter((s) => !hidden.includes(s.series.key)),
            [series, hidden, fill, fillOpacity, lineWidth, lineStyle, curve, markerShape, markerSize, valueLabels],
        );

        const hasData = useMemo(
            () => data.length > 0 && styles.some((s) => data.some((datum) => Number.isFinite(datum.values[s.series.key] ?? Number.NaN))),
            [data, styles],
        );
        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const tickFormatter = useMemo(() => createTickFormatter(locale), [locale]);
        const format = useCallback((value: number, info?: RadarChartPointInfo) => (formatValue ? formatValue(value, info) : numberFormat(value)), [formatValue, numberFormat]);
        const tickFormat = formatTick ?? tickFormatter;
        const axisLabel = useCallback((datum: RadarChartDatum, index: number) => (formatAxisLabel ? formatAxisLabel(datum, index) : datum.label), [formatAxisLabel]);

        const valueLabel = useCallback(
            (value: number, style: ResolvedSeriesStyle, datumIndex: number, ratio: number) => {
                const info: RadarChartPointInfo = { datum: data[datumIndex], datumIndex, series: style.series, value, ratio };
                return formatLabel ? formatLabel(value, info) : format(value, info);
            },
            [data, formatLabel, format],
        );

        const chartHeight = Math.max(120, height ?? 320);
        const ready = hasData && !loading && width > 0;

        const layout = useMemo<RadarLayout | null>(
            () =>
                ready
                    ? buildRadarLayout({
                          data,
                          styles,
                          width,
                          height: chartHeight,
                          shape,
                          startAngle,
                          scaleMode,
                          min,
                          max,
                          tickCount: clamp(tickCount, 1, 20),
                          missingValues,
                          showAxisLabels,
                          axisLabelFontSize,
                          axisLabelMaxWidth,
                          showTickLabels,
                          tickFontSize,
                          valueFontSize: valueLabelFontSize,
                          referenceRings,
                          axisLabel,
                          formatTick: tickFormat,
                          formatLabel: valueLabel,
                      })
                    : null,
            [
                ready,
                data,
                styles,
                width,
                chartHeight,
                shape,
                startAngle,
                scaleMode,
                min,
                max,
                tickCount,
                missingValues,
                showAxisLabels,
                axisLabelFontSize,
                axisLabelMaxWidth,
                showTickLabels,
                tickFontSize,
                valueLabelFontSize,
                referenceRings,
                axisLabel,
                tickFormat,
                valueLabel,
            ],
        );

        const infoFor = useCallback(
            (axis: number, position: number): RadarChartPointInfo | null => {
                const style = styles[position];
                const datum = data[axis];
                if (!style || !datum) return null;
                const point = layout?.series[position]?.points[axis];
                const raw = datum.values[style.series.key];
                return { datum, datumIndex: axis, series: style.series, value: typeof raw === 'number' ? raw : Number.NaN, ratio: point?.ratio ?? 0 };
            },
            [styles, data, layout],
        );

        const resolved = useMemo(() => {
            if (!layout || !active || active.axis >= data.length) return null;
            const { axis } = active;
            const rows: TooltipRow[] = [];
            const points: RadarChartPointInfo[] = [];
            let anchor = layout.spokes[axis];
            let outer = -1;
            styles.forEach((style, position) => {
                if (pointMode && active.seriesPos !== position) return;
                const info = infoFor(axis, position);
                const point = layout.series[position]?.points[axis];
                if (!info || !point) return;
                if (!point.missing) {
                    points.push(info);
                    const distance = Math.hypot(point.x - layout.cx, point.y - layout.cy);
                    if (distance > outer) {
                        outer = distance;
                        anchor = { x: point.x, y: point.y };
                    }
                }
                rows.push({ info, color: style.color, lineStyle: style.lineStyle, fill: style.fill, missing: point.missing });
            });
            const info: RadarChartAxisInfo = { datum: data[axis], datumIndex: axis, points, point: pointMode ? (points[0] ?? null) : null };
            return { info, rows, anchor };
        }, [layout, active, data, styles, pointMode, infoFor]);

        useEffect(() => {
            if (active && (active.axis >= data.length || (active.seriesPos !== null && active.seriesPos >= styles.length))) setActive(null);
        }, [active, data.length, styles.length, setActive]);

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const hoverInfoRef = useRef<RadarChartAxisInfo | null>(null);
        hoverInfoRef.current = resolved?.info ?? null;
        const hoverKey = resolved ? `${active?.axis}:${resolved.info.point?.series.key ?? ''}` : '';
        const lastHoverKey = useRef('');
        useEffect(() => {
            if (lastHoverKey.current === hoverKey) return;
            lastHoverKey.current = hoverKey;
            onHoverRef.current?.(hoverInfoRef.current);
        }, [hoverKey]);

        const hasActive = active !== null;
        useEffect(() => {
            if (!hasActive) return;
            const onPointerDown = (event: PointerEvent) => {
                if (rootRef.current && !rootRef.current.contains(event.target as Node)) setActive(null);
            };
            document.addEventListener('pointerdown', onPointerDown);
            return () => document.removeEventListener('pointerdown', onPointerDown);
        }, [hasActive, setActive]);

        const seriesAt = useCallback(
            (axis: number): number[] => {
                if (!layout) return [];
                return layout.series
                    .map((s, position) => ({ position, point: s.points[axis] }))
                    .filter(({ point }) => point && !point.missing)
                    .sort((a, b) => b.point.ratio - a.point.ratio)
                    .map(({ position }) => position);
            },
            [layout],
        );

        const stateFor = useCallback(
            (axis: number, seriesPos: number | null): ActiveState => {
                if (!pointMode) return { axis, seriesPos: null };
                const candidates = seriesAt(axis);
                return { axis, seriesPos: seriesPos !== null && candidates.includes(seriesPos) ? seriesPos : (candidates[0] ?? null) };
            },
            [pointMode, seriesAt],
        );

        const pick = useCallback(
            (x: number, y: number): ActiveState | null => {
                if (!layout || !data.length) return null;
                const dx = x - layout.cx;
                const dy = y - layout.cy;
                const distance = Math.hypot(dx, dy);
                if (distance > layout.radius + hitSlack) return null;
                const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
                const axis = nearestAxis(layout.angles, angle);
                if (!pointMode) return { axis, seriesPos: null };
                let best: number | null = null;
                let bestDistance = Number.POSITIVE_INFINITY;
                layout.series.forEach((s, position) => {
                    const point = s.points[axis];
                    if (!point || point.missing) return;
                    const d = Math.hypot(point.x - x, point.y - y);
                    if (d < bestDistance) {
                        bestDistance = d;
                        best = position;
                    }
                });
                return { axis, seriesPos: best };
            },
            [layout, data.length, pointMode],
        );

        const select = useCallback(
            (state: ActiveState | null) => {
                if (!state || !layout) return;
                setActive(state);
                const axisInfo: RadarChartAxisInfo = { datum: data[state.axis], datumIndex: state.axis, points: [], point: null };
                styles.forEach((_, position) => {
                    const info = infoFor(state.axis, position);
                    const point = layout.series[position]?.points[state.axis];
                    if (info && point && !point.missing) axisInfo.points.push(info);
                });
                const pointInfo = state.seriesPos !== null ? infoFor(state.axis, state.seriesPos) : null;
                if (pointInfo && Number.isFinite(pointInfo.value)) axisInfo.point = pointInfo;
                if (axisInfo.point && onPointClick) {
                    onPointClick(axisInfo.point);
                    return;
                }
                if (onAxisClick) {
                    onAxisClick(axisInfo);
                    return;
                }
                if (onPointClick && axisInfo.points.length === 1) onPointClick(axisInfo.points[0]);
            },
            [layout, data, styles, infoFor, onPointClick, onAxisClick, setActive],
        );

        const toggleSeries = useCallback(
            (key: string) => {
                setActive(null);
                setHighlighted(null);
                const next = hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
                if (hiddenSeries === undefined) setInnerHidden(next);
                onHiddenSeriesChange?.(next);
            },
            [hidden, hiddenSeries, onHiddenSeriesChange, setActive],
        );

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!layout || event.target !== event.currentTarget) return;
            pointerRef.current = null;
            const count = data.length;
            const moveAxis = (axis: number) => {
                event.preventDefault();
                setActive(stateFor(((axis % count) + count) % count, active?.seriesPos ?? null));
            };
            switch (event.key) {
                case 'Escape':
                    if (active) {
                        event.preventDefault();
                        setActive(null);
                    }
                    return;
                case 'Enter':
                case ' ':
                    if (active) {
                        event.preventDefault();
                        select(active);
                    }
                    return;
                case 'Home':
                    moveAxis(0);
                    return;
                case 'End':
                    moveAxis(count - 1);
                    return;
                case 'ArrowRight':
                    moveAxis(active ? active.axis + 1 : 0);
                    return;
                case 'ArrowLeft':
                    moveAxis(active ? active.axis - 1 : count - 1);
                    return;
                case 'ArrowUp':
                case 'ArrowDown': {
                    if (!pointMode || !active) return;
                    const candidates = seriesAt(active.axis);
                    const index = candidates.indexOf(active.seriesPos ?? -1);
                    const nextIndex = index + (event.key === 'ArrowUp' ? -1 : 1);
                    if (index < 0 || nextIndex < 0 || nextIndex >= candidates.length) return;
                    event.preventDefault();
                    setActive({ axis: active.axis, seriesPos: candidates[nextIndex] });
                    return;
                }
                default:
            }
        };

        const localPoint = (event: React.PointerEvent | React.MouseEvent) => {
            const rect = svgElement?.getBoundingClientRect();
            return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
        };

        const legendItems = useMemo<RadarChartLegendItem[]>(
            () =>
                series.map((s, index) => ({
                    key: s.key,
                    label: s.label,
                    color: s.color ?? paletteColor(index),
                    hidden: hidden.includes(s.key),
                    lineStyle: s.lineStyle ?? lineStyle,
                    fill: s.fill ?? fill,
                })),
            [series, hidden, lineStyle, fill],
        );

        const ratios = useMemo(() => (layout ? layout.series.map((s) => s.points.map((p) => p.ratio)) : []), [layout]);
        const visibleSeries = useMemo(() => styles.map((s) => s.series), [styles]);

        const multiSeries = series.length > 1;
        const activeAxisLabel = resolved && active ? axisLabel(data[active.axis], active.axis) : '';
        const activeText = resolved
            ? `${activeAxisLabel}: ${resolved.rows.map(({ info, missing }) => `${multiSeries ? `${info.series.label} ` : ''}${missing ? missingText : format(info.value, info)}`).join(', ') || missingText}`
            : '';
        const summary = ariaLabel ?? `Radar chart with ${data.length} ${data.length === 1 ? 'axis' : 'axes'} and ${styles.length} series`;

        const tooltipContent =
            resolved && tooltipMode !== 'none' && resolved.rows.length ? (
                renderTooltip ? (
                    renderTooltip(resolved.info)
                ) : (
                    <RadarChartTooltipContent
                        title={activeAxisLabel}
                        description={active ? data[active.axis]?.description : undefined}
                        rows={resolved.rows}
                        missingText={missingText}
                        format={format}
                    />
                )
            ) : null;

        const interactive = Boolean(layout);
        const clickable = Boolean(onPointClick || onAxisClick);
        const legendVisible = (showLegend ?? multiSeries) && series.length > 0;
        const highlightSeries = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : null;
        const hoverSeries = dimOnHover && pointMode && resolved?.info.point ? resolved.info.point.series.key : null;
        const focusSeries = highlightSeries ?? hoverSeries;
        const activeAxis = active && layout ? active.axis : null;
        const activeSeriesKey = pointMode ? (resolved?.info.point?.series.key ?? null) : null;
        const legend = legendVisible ? (
            <RadarChartLegend
                items={legendItems}
                toggleable={legendToggleable ?? multiSeries}
                label="Series"
                onToggle={toggleSeries}
                onHighlight={highlightOnLegendHover ? setHighlighted : null}
            />
        ) : null;
        const legendFirst = legendPosition === 'top' || legendPosition === 'left';
        const sideLegend = legendPosition === 'left' || legendPosition === 'right';
        const reveal = animate && duration > 0;
        const rootStyle = {
            ...style,
            '--eui-radar-chart-duration': `${duration}ms`,
            '--eui-radar-chart-axis-font': `${axisLabelFontSize}px`,
            '--eui-radar-chart-tick-font': `${tickFontSize}px`,
            '--eui-radar-chart-value-font': `${valueLabelFontSize}px`,
            ...(gridColor ? { '--eui-radar-chart-grid-color': cssColor(gridColor) } : {}),
            ...(axisColor ? { '--eui-radar-chart-axis-color': cssColor(axisColor) } : {}),
            ...(valueLabelColor ? { '--eui-radar-chart-value-color': cssColor(valueLabelColor) } : {}),
        } as React.CSSProperties;

        const plot = (
            <div
                ref={setPlotElement}
                className={cn('eui-radar-chart-plot', { 'eui-radar-chart-interactive': interactive })}
                style={{ height: `${chartHeight}px` }}
                role={interactive ? 'group' : 'img'}
                aria-roledescription={interactive ? 'radar chart' : undefined}
                aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                aria-describedby={interactive ? (tooltipContent ? tooltipId : hintId) : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={handleKeyDown}
                onFocus={(event) => {
                    if (interactive && event.target === event.currentTarget && active === null) setActive(stateFor(0, null));
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) setActive(null);
                }}
            >
                {loading && <RadarChartSkeleton />}
                {!loading && !hasData && <div className="eui-radar-chart-empty">{emptyMessage}</div>}
                {layout && (
                    <svg
                        ref={setSvgElement}
                        className={cn('eui-radar-chart-svg', { 'eui-radar-chart-svg-pointer': clickable && active !== null })}
                        width={layout.width}
                        height={layout.height}
                        viewBox={`0 0 ${layout.width} ${layout.height}`}
                        aria-hidden="true"
                        focusable="false"
                        onPointerMove={(event) => {
                            pointerRef.current = tooltipFollowPointer && event.pointerType !== 'touch' ? { x: event.clientX, y: event.clientY } : null;
                            const point = localPoint(event);
                            setActive(pick(point.x, point.y));
                            repositionRef.current?.();
                        }}
                        onPointerDown={(event) => {
                            const point = localPoint(event);
                            const next = pick(point.x, point.y);
                            if (next) setActive(next);
                        }}
                        onPointerLeave={(event) => {
                            pointerRef.current = null;
                            if (event.pointerType === 'mouse') setActive(null);
                        }}
                        onClick={(event) => {
                            const point = localPoint(event);
                            select(pick(point.x, point.y));
                        }}
                    >
                        <RadarChartGrid layout={layout} showGrid={showGrid} gridStyle={gridStyle} showSpokes={showSpokes} activeAxis={activeAxis} />
                        <RadarChartReferences layout={layout} />
                        <RadarChartSeriesLayer series={layout.series} focusSeries={focusSeries} markers={markers} origin={`${r2(layout.cx)}px ${r2(layout.cy)}px`} />
                        <RadarChartAxisLabels layout={layout} activeAxis={activeAxis} />
                        {tooltipMode !== 'none' && <RadarChartActive series={layout.series} axis={activeAxis} seriesKey={activeSeriesKey} />}
                    </svg>
                )}
            </div>
        );

        return (
            <div
                ref={setRefs}
                {...rest}
                style={rootStyle}
                aria-busy={loading || undefined}
                className={cn(
                    'eui-radar-chart',
                    `eui-radar-chart-legend-${legendPosition}`,
                    {
                        'eui-radar-chart-animate': reveal,
                        'eui-radar-chart-clickable': clickable,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-radar-chart-body">
                        {legendFirst && legend}
                        {plot}
                        {!legendFirst && legend}
                    </div>
                ) : (
                    <>
                        {legendFirst && legend}
                        {plot}
                        {!legendFirst && legend}
                    </>
                )}
                {interactive && (
                    <span id={hintId} className="eui-visually-hidden">
                        {`${axisHint}${pointMode ? seriesHint : ''}${clickable ? clickHint : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && (
                    <RadarChartDataTable caption={summary} data={data} series={visibleSeries} ratios={ratios} axisLabel={axisLabel} formatValue={format} missingText={missingText} />
                )}
                <RadarChartTooltip svg={svgElement} anchor={tooltipContent && resolved ? resolved.anchor : null} pointerRef={pointerRef} repositionRef={repositionRef} id={tooltipId}>
                    {tooltipContent}
                </RadarChartTooltip>
            </div>
        );
    },
);

RadarChart.displayName = 'RadarChart';

export { RadarChart };
