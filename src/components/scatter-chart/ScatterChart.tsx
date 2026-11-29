import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './scatter-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import { cssColor, paletteColor } from './scatter-chart-colors';
import { createSizeScale, prepareSeries, type PreparedPoint } from './scatter-chart-data';
import { buildScatterChartLayout, defaultAxisFontSize, defaultValueFontSize, type PointShape, type ScatterChartLayout } from './scatter-chart-layout';
import { createNumberFormatter, createTickFormatter, isFiniteNumber } from './scatter-chart-scale';
import type {
    ScatterChartPointInfo,
    ScatterChartProps,
    ScatterChartReferenceBand,
    ScatterChartReferenceLine,
    ScatterChartSeries,
    ScatterChartViewport,
} from './scatter-chart-types';
import { ScatterChartActive } from './ScatterChartActive';
import { ScatterChartAxis } from './ScatterChartAxis';
import { ScatterChartDataTable } from './ScatterChartDataTable';
import { ScatterChartLabels } from './ScatterChartLabels';
import { ScatterChartLegend, type ScatterChartLegendItem, type SizeLegend } from './ScatterChartLegend';
import { ScatterChartPoints } from './ScatterChartPoints';
import { ScatterChartBands, ScatterChartReferenceLines } from './ScatterChartReferences';
import { ScatterChartSkeleton } from './ScatterChartSkeleton';
import { ScatterChartTooltip, type TooltipPointer } from './ScatterChartTooltip';
import { ScatterChartTooltipContent, type TooltipField } from './ScatterChartTooltipContent';
import { useScatterChartWidth } from './use-scatter-chart-width';

const noReferenceLines: ScatterChartReferenceLine[] = [];
const noReferenceBands: ScatterChartReferenceBand[] = [];
const noHidden: string[] = [];
const defaultSizeRange: [number, number] = [4, 28];
const missingText = 'No data';
const navHint = 'Use the left and right arrow keys to move between points in a series, Page Up and Page Down to jump, Home and End to go to the first or last point.';
const seriesHint = ' Use the up and down arrow keys to switch series.';
const clickHint = ' Press Enter to select.';
const zoomHint = ' Press plus or minus to zoom and Escape to reset the zoom.';
const dragThreshold = 8;
const hitSlop = 14;
const wheelZoomIn = 0.8;
const keyZoomIn = 0.5;
const morphLimit = 1500;
const minZoomRatio = 1e-5;

interface ActiveState {
    series: number;
    index: number;
}

interface DragSelection {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    pointerId: number;
}

interface ActiveTarget {
    info: ScatterChartPointInfo;
    shape: PointShape;
    prepared: PreparedPoint;
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
const toT = (value: number, log: boolean) => (log ? Math.log10(value) : value);
const fromT = (value: number, log: boolean) => (log ? 10 ** value : value);

const fitAxis = (a: number, b: number, fullMin: number, fullMax: number, log: boolean): [number, number] => {
    const lo = toT(fullMin, log);
    const hi = toT(fullMax, log);
    const full = hi - lo;
    let from = toT(Math.min(a, b), log);
    let to = toT(Math.max(a, b), log);
    const minimum = Math.abs(full) * minZoomRatio || minZoomRatio;
    if (to - from < minimum) {
        const center = (from + to) / 2;
        from = center - minimum / 2;
        to = center + minimum / 2;
    }
    const span = Math.min(to - from, full);
    if (from < lo) {
        from = lo;
        to = lo + span;
    }
    if (to > hi) {
        to = hi;
        from = hi - span;
    }
    return [fromT(from, log), fromT(to, log)];
};

const niceRound = (value: number): number => {
    if (!(value > 0)) return 0;
    const magnitude = 10 ** Math.floor(Math.log10(value));
    const steps = [1, 2, 2.5, 5, 10];
    const fraction = value / magnitude;
    const step = steps.reduce((best, s) => (Math.abs(s - fraction) < Math.abs(best - fraction) ? s : best), 1);
    return Number((step * magnitude).toPrecision(6));
};

const hasSizeData = (series: ScatterChartSeries[]) => series.some((s) => s.data.some((p) => isFiniteNumber(p.size)));

const ScatterChart = forwardRef<HTMLDivElement, ScatterChartProps>(
    (
        {
            series,
            height,
            xScale = 'linear',
            yScale = 'linear',
            xMin,
            xMax,
            yMin,
            yMax,
            xIncludeZero = false,
            yIncludeZero = false,
            xTickCount,
            yTickCount,
            showGrid = true,
            showXGrid = true,
            gridStyle = 'solid',
            showXAxis = true,
            showYAxis = true,
            showAxisLine = true,
            showZeroLines = true,
            axisFontSize = defaultAxisFontSize,
            gridColor,
            axisColor,
            valueLabelColor,
            xAxisLabel,
            yAxisLabel,
            marker = 'circle',
            markerSize = 5,
            fillOpacity,
            sizeRange = defaultSizeRange,
            sizeScale = 'area',
            sizeMin,
            sizeMax,
            sizeLabel,
            showSizeLegend,
            showLine = false,
            lineStyle = 'solid',
            trendline = 'none',
            valueLabels = false,
            labelContent = 'label',
            valueLabelFontSize = defaultValueFontSize,
            referenceLines = noReferenceLines,
            referenceBands = noReferenceBands,
            xReferenceLines = noReferenceLines,
            xReferenceBands = noReferenceBands,
            showLegend,
            legendPosition = 'top',
            legendToggleable,
            hiddenSeries,
            defaultHiddenSeries = noHidden,
            onHiddenSeriesChange,
            highlightOnLegendHover = true,
            dimOnHover = true,
            showTooltip = true,
            tooltipFollowPointer = false,
            crosshair = true,
            zoomable = false,
            viewport,
            defaultViewport = null,
            onViewportChange,
            locale = 'en-US',
            formatX,
            formatY,
            formatSize,
            formatXTick,
            formatYTick,
            formatLabel,
            renderTooltip,
            onPointClick,
            onHover,
            loading = false,
            emptyMessage = 'No data to display',
            animate = true,
            animationDuration,
            initialWidth,
            accessibleTableLimit = 1000,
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
        const [innerViewport, setInnerViewport] = useState<ScatterChartViewport | null>(defaultViewport);
        const [active, setActiveState] = useState<ActiveState | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const [selection, setSelection] = useState<DragSelection | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const suppressClickRef = useRef(false);
        const width = useScatterChartWidth(plotElement, initialWidth);
        const uid = useStableId();
        const baseId = `eui-scatter-chart-${uid}`;
        const clipId = `${baseId}-clip`;
        const tooltipId = `${baseId}-tip`;
        const hintId = `${baseId}-hint`;
        const hidden = hiddenSeries ?? innerHidden;
        const currentViewport = viewport !== undefined ? viewport : innerViewport;

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const setActive = useCallback((next: ActiveState | null) => {
            setActiveState((prev) => (prev === next || (prev && next && prev.series === next.series && prev.index === next.index) ? prev : next));
        }, []);

        const bubbleData = useMemo(() => hasSizeData(series), [series]);
        const prepared = useMemo(
            () =>
                prepareSeries(series, hidden, {
                    marker,
                    markerSize,
                    fillOpacity: fillOpacity ?? (bubbleData ? 0.6 : 0.8),
                    showLine,
                    lineStyle,
                    trendline,
                    valueLabels,
                    xScale,
                    yScale,
                }),
            [series, hidden, marker, markerSize, fillOpacity, bubbleData, showLine, lineStyle, trendline, valueLabels, xScale, yScale],
        );
        const sizes = useMemo(() => createSizeScale(series, xScale, yScale, sizeRange, sizeScale, sizeMin, sizeMax), [series, xScale, yScale, sizeRange, sizeScale, sizeMin, sizeMax]);

        const pointCount = useMemo(() => prepared.reduce((acc, s) => acc + s.points.length, 0), [prepared]);
        const hasData = pointCount > 0;
        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const tickFormatter = useMemo(() => createTickFormatter(locale), [locale]);
        const r2Format = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [locale]);
        const fmtX = useCallback((value: number, info?: ScatterChartPointInfo) => (formatX ? formatX(value, info) : numberFormat(value)), [formatX, numberFormat]);
        const fmtY = useCallback((value: number, info?: ScatterChartPointInfo) => (formatY ? formatY(value, info) : numberFormat(value)), [formatY, numberFormat]);
        const fmtSize = useCallback((value: number, info?: ScatterChartPointInfo) => (formatSize ? formatSize(value, info) : numberFormat(value)), [formatSize, numberFormat]);
        const xTickFormat = formatXTick ?? tickFormatter;
        const yTickFormat = formatYTick ?? tickFormatter;
        const formatTrend = useCallback((r2: number) => `R² = ${r2Format.format(r2)}`, [r2Format]);

        const labelText = useCallback(
            (point: PreparedPoint): string => {
                if (formatLabel) return formatLabel(point.info);
                if (labelContent === 'x') return fmtX(point.x, point.info);
                if (labelContent === 'y') return fmtY(point.y, point.info);
                if (labelContent === 'xy') return `${fmtX(point.x, point.info)}, ${fmtY(point.y, point.info)}`;
                if (labelContent === 'size') return point.size === null ? '' : fmtSize(point.size, point.info);
                return point.info.point.label ?? fmtY(point.y, point.info);
            },
            [formatLabel, labelContent, fmtX, fmtY, fmtSize],
        );

        const chartHeight = Math.max(100, height ?? 300);
        const ready = hasData && !loading && width > 0;

        const layout = useMemo<ScatterChartLayout | null>(
            () =>
                ready
                    ? buildScatterChartLayout({
                          prepared,
                          sizeScale: sizes,
                          width,
                          height: chartHeight,
                          xScale,
                          yScale,
                          xMin,
                          xMax,
                          yMin,
                          yMax,
                          xIncludeZero,
                          yIncludeZero,
                          xTickCount,
                          yTickCount,
                          viewport: zoomable ? currentViewport : null,
                          showXAxis,
                          showYAxis,
                          axisFontSize,
                          valueFontSize: valueLabelFontSize,
                          xAxisLabel,
                          yAxisLabel,
                          referenceLines,
                          referenceBands,
                          xReferenceLines,
                          xReferenceBands,
                          formatXTick: xTickFormat,
                          formatYTick: yTickFormat,
                          formatLabel: labelText,
                          formatTrend,
                      })
                    : null,
            [
                ready,
                prepared,
                sizes,
                width,
                chartHeight,
                xScale,
                yScale,
                xMin,
                xMax,
                yMin,
                yMax,
                xIncludeZero,
                yIncludeZero,
                xTickCount,
                yTickCount,
                zoomable,
                currentViewport,
                showXAxis,
                showYAxis,
                axisFontSize,
                valueLabelFontSize,
                xAxisLabel,
                yAxisLabel,
                referenceLines,
                referenceBands,
                xReferenceLines,
                xReferenceBands,
                xTickFormat,
                yTickFormat,
                labelText,
                formatTrend,
            ],
        );

        const resolveTarget = useCallback(
            (state: ActiveState | null): ActiveTarget | null => {
                if (!layout || !state) return null;
                const shapeSeries = layout.series[state.series];
                const shape = shapeSeries?.points[state.index];
                const point = prepared[state.series]?.points[state.index];
                if (!shape || !point || !shape.inside) return null;
                return { info: point.info, shape, prepared: point };
            },
            [layout, prepared],
        );

        const target = useMemo(() => resolveTarget(active), [resolveTarget, active]);

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const hoverKey = target ? target.shape.id : '';
        const hoverInfoRef = useRef<ScatterChartPointInfo | null>(null);
        hoverInfoRef.current = target?.info ?? null;
        const lastHoverKey = useRef('');
        useEffect(() => {
            if (lastHoverKey.current === hoverKey) return;
            lastHoverKey.current = hoverKey;
            onHoverRef.current?.(hoverInfoRef.current);
        }, [hoverKey]);

        const hiddenKey = JSON.stringify(hidden);
        useEffect(() => {
            setActive(null);
        }, [hiddenKey, setActive]);

        const hasActive = active !== null;
        useEffect(() => {
            if (!hasActive) return;
            const onPointerDown = (event: PointerEvent) => {
                if (rootRef.current && !rootRef.current.contains(event.target as Node)) setActive(null);
            };
            document.addEventListener('pointerdown', onPointerDown);
            return () => document.removeEventListener('pointerdown', onPointerDown);
        }, [hasActive, setActive]);

        const updateViewport = useCallback(
            (next: ScatterChartViewport | null) => {
                if (viewport === undefined) setInnerViewport(next);
                onViewportChange?.(next);
            },
            [viewport, onViewportChange],
        );

        const applyViewport = useCallback(
            (next: ScatterChartViewport) => {
                if (!layout) return;
                const { fullX, fullY } = layout;
                const [x0, x1] = fitAxis(next.xMin, next.xMax, fullX.min, fullX.max, fullX.log);
                const [y0, y1] = fitAxis(next.yMin, next.yMax, fullY.min, fullY.max, fullY.log);
                const tolerance = 1e-9;
                const fullXCovered = toT(x0, fullX.log) <= toT(fullX.min, fullX.log) + tolerance && toT(x1, fullX.log) >= toT(fullX.max, fullX.log) - tolerance;
                const fullYCovered = toT(y0, fullY.log) <= toT(fullY.min, fullY.log) + tolerance && toT(y1, fullY.log) >= toT(fullY.max, fullY.log) - tolerance;
                updateViewport(fullXCovered && fullYCovered ? null : { xMin: x0, xMax: x1, yMin: y0, yMax: y1 });
            },
            [layout, updateViewport],
        );

        const zoomBy = useCallback(
            (factor: number, cx?: number, cy?: number) => {
                if (!layout) return;
                const { plot } = layout;
                const px = cx ?? (plot.left + plot.right) / 2;
                const py = cy ?? (plot.top + plot.bottom) / 2;
                applyViewport({
                    xMin: layout.pixelToX(px - (px - plot.left) * factor),
                    xMax: layout.pixelToX(px + (plot.right - px) * factor),
                    yMin: layout.pixelToY(py + (plot.bottom - py) * factor),
                    yMax: layout.pixelToY(py - (py - plot.top) * factor),
                });
            },
            [layout, applyViewport],
        );

        const pick = useCallback(
            (px: number, py: number): ActiveState | null => {
                if (!layout) return null;
                let best: ActiveState | null = null;
                let bestScore = Number.POSITIVE_INFINITY;
                layout.series.forEach((s, seriesPos) => {
                    s.points.forEach((point, index) => {
                        if (!point.inside) return;
                        const distance = Math.hypot(point.x - px, point.y - py);
                        const score = distance <= point.r ? point.r - 1e6 : distance - point.r;
                        if (score < bestScore) {
                            bestScore = score;
                            best = { series: seriesPos, index };
                        }
                    });
                });
                return bestScore <= hitSlop ? best : null;
            },
            [layout],
        );

        const localPoint = (event: React.PointerEvent | React.MouseEvent) => {
            const rect = svgElement?.getBoundingClientRect();
            return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
        };

        const selectTarget = useCallback(
            (state: ActiveState | null) => {
                const resolved = resolveTarget(state);
                if (!resolved || !state) return;
                setActive(state);
                onPointClick?.(resolved.info);
            },
            [resolveTarget, setActive, onPointClick],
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

        const firstNavigable = useCallback((): ActiveState | null => {
            if (!layout) return null;
            const seriesPos = layout.series.findIndex((s) => s.nav.length > 0);
            return seriesPos < 0 ? null : { series: seriesPos, index: layout.series[seriesPos].nav[0] };
        }, [layout]);

        const nearestInSeries = (seriesPos: number, x: number): number | null => {
            if (!layout) return null;
            const s = layout.series[seriesPos];
            let best: number | null = null;
            let distance = Number.POSITIVE_INFINITY;
            s.nav.forEach((index) => {
                const d = Math.abs(s.points[index].x - x);
                if (d < distance) {
                    distance = d;
                    best = index;
                }
            });
            return best;
        };

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!layout || event.target !== event.currentTarget) return;
            pointerRef.current = null;
            if (event.key === 'Escape') {
                if (active !== null) {
                    event.preventDefault();
                    setActive(null);
                } else if (zoomable && currentViewport) {
                    event.preventDefault();
                    updateViewport(null);
                }
                return;
            }
            if ((event.key === 'Enter' || event.key === ' ') && target) {
                event.preventDefault();
                selectTarget(active);
                return;
            }
            if (zoomable && (event.key === '+' || event.key === '=' || event.key === '-' || event.key === '_')) {
                event.preventDefault();
                zoomBy(event.key === '-' || event.key === '_' ? 1 / keyZoomIn : keyZoomIn, target?.shape.x, target?.shape.y);
                return;
            }
            const horizontal = ['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'];
            const vertical = ['ArrowUp', 'ArrowDown'];
            if (!horizontal.includes(event.key) && !vertical.includes(event.key)) return;
            event.preventDefault();
            if (!target || !active) {
                setActive(firstNavigable());
                return;
            }
            if (vertical.includes(event.key)) {
                const direction = event.key === 'ArrowDown' ? 1 : -1;
                for (let s = active.series + direction; s >= 0 && s < layout.series.length; s += direction) {
                    const index = nearestInSeries(s, target.shape.x);
                    if (index !== null) {
                        setActive({ series: s, index });
                        return;
                    }
                }
                return;
            }
            const nav = layout.series[active.series].nav;
            if (!nav.length) return;
            let position = nav.indexOf(active.index);
            if (position < 0) position = nav.indexOf(nearestInSeries(active.series, target.shape.x) ?? nav[0]);
            const jump = Math.max(1, Math.round(nav.length / 10));
            const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageDown: jump, PageUp: -jump };
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? nav.length - 1 : clamp(position + steps[event.key], 0, nav.length - 1);
            setActive({ series: active.series, index: nav[next] });
        };

        const wheelRef = useRef({ layout, zoomBy });
        useEffect(() => {
            wheelRef.current = { layout, zoomBy };
        }, [layout, zoomBy]);

        useEffect(() => {
            if (!zoomable || !svgElement) return;
            const onWheel = (event: WheelEvent) => {
                const latest = wheelRef.current;
                if (!(event.ctrlKey || event.metaKey) || !latest.layout) return;
                event.preventDefault();
                const rect = svgElement.getBoundingClientRect();
                const { plot } = latest.layout;
                latest.zoomBy(
                    event.deltaY < 0 ? wheelZoomIn : 1 / wheelZoomIn,
                    clamp(event.clientX - rect.left, plot.left, plot.right),
                    clamp(event.clientY - rect.top, plot.top, plot.bottom),
                );
            };
            svgElement.addEventListener('wheel', onWheel, { passive: false });
            return () => svgElement.removeEventListener('wheel', onWheel);
        }, [zoomable, svgElement]);

        const finishSelection = (end: { x: number; y: number }, current: DragSelection) => {
            if (!layout) return;
            const { plot } = layout;
            const x0 = clamp(Math.min(current.x0, end.x), plot.left, plot.right);
            const x1 = clamp(Math.max(current.x0, end.x), plot.left, plot.right);
            const y0 = clamp(Math.min(current.y0, end.y), plot.top, plot.bottom);
            const y1 = clamp(Math.max(current.y0, end.y), plot.top, plot.bottom);
            const wide = x1 - x0 >= dragThreshold;
            const tall = y1 - y0 >= dragThreshold;
            if (!wide && !tall) return;
            suppressClickRef.current = true;
            setActive(null);
            applyViewport({
                xMin: layout.pixelToX(wide ? x0 : plot.left),
                xMax: layout.pixelToX(wide ? x1 : plot.right),
                yMin: layout.pixelToY(tall ? y1 : plot.bottom),
                yMax: layout.pixelToY(tall ? y0 : plot.top),
            });
        };

        const multiSeries = series.length > 1;
        const legendItems = useMemo<ScatterChartLegendItem[]>(
            () =>
                series.map((s, index) => ({
                    key: s.key,
                    label: s.label,
                    color: s.color ?? paletteColor(index),
                    marker: s.marker ?? marker,
                    hidden: hidden.includes(s.key),
                })),
            [series, hidden, marker],
        );

        const sizeLegendVisible = (showSizeLegend ?? true) && sizes.active;
        const sizeLegend = useMemo<SizeLegend | null>(() => {
            if (!sizeLegendVisible || !(sizes.max > 0)) return null;
            const values: number[] = [];
            [sizes.max, sizes.max / 2, sizes.max / 5].forEach((raw, i) => {
                const value = i === 0 ? sizes.max : niceRound(raw);
                if (value > sizes.min && value > 0 && !values.includes(value)) values.push(value);
            });
            return { label: sizeLabel ?? 'Size', entries: values.map((value) => ({ value, text: fmtSize(value), r: sizes.radius(value, 0) })) };
        }, [sizeLegendVisible, sizes, sizeLabel, fmtSize]);

        const xHeader = xAxisLabel ?? 'X';
        const yHeader = yAxisLabel ?? 'Y';
        const sizeHeader = sizes.active ? (sizeLabel ?? 'Size') : null;

        const fieldsFor = useCallback(
            (point: PreparedPoint): TooltipField[] => {
                const fields: TooltipField[] = [
                    { label: xHeader, value: fmtX(point.x, point.info) },
                    { label: yHeader, value: fmtY(point.y, point.info) },
                ];
                if (point.size !== null) fields.push({ label: sizeHeader ?? 'Size', value: fmtSize(point.size, point.info) });
                return fields;
            },
            [xHeader, yHeader, sizeHeader, fmtX, fmtY, fmtSize],
        );

        const activeText = target
            ? `${target.info.series.label}${target.info.point.label !== undefined ? `, ${target.info.point.label}` : ''}: ${fieldsFor(target.prepared)
                  .map((field) => `${field.label} ${field.value}`)
                  .join(', ')}`
            : '';
        const kind = sizes.active ? 'Bubble chart' : 'Scatter chart';
        const summary =
            ariaLabel ?? `${kind} with ${pointCount} ${pointCount === 1 ? 'point' : 'points'}${prepared.length > 1 ? ` in ${prepared.length} series` : ''}`;
        const trendText = prepared
            .filter((s) => s.trend)
            .map((s) => {
                const trend = s.trend;
                return trend ? `${s.series.label} trend: slope ${numberFormat(trend.slope)}, intercept ${numberFormat(trend.intercept)}, ${formatTrend(trend.r2)}.` : '';
            })
            .join(' ');

        const tooltipContent =
            target && showTooltip ? (
                renderTooltip ? (
                    renderTooltip(target.info)
                ) : (
                    <ScatterChartTooltipContent
                        info={target.info}
                        color={target.prepared.color}
                        marker={prepared[active?.series ?? 0]?.marker ?? marker}
                        showSeries={multiSeries}
                        fields={fieldsFor(target.prepared)}
                    />
                )
            ) : null;

        const interactive = Boolean(layout);
        const itemsVisible = (showLegend ?? multiSeries) && series.length > 0;
        const legendVisible = itemsVisible || Boolean(sizeLegend && showLegend !== false);
        const highlightSeries = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : null;
        const hoverSeries = dimOnHover && multiSeries && target ? target.info.series.key : null;
        const focusSeries = highlightSeries ?? hoverSeries;
        const legend = legendVisible ? (
            <ScatterChartLegend
                items={legendItems}
                showItems={itemsVisible}
                toggleable={legendToggleable ?? multiSeries}
                label="Series"
                size={showLegend === false ? null : sizeLegend}
                onToggle={toggleSeries}
                onHighlight={highlightOnLegendHover ? setHighlighted : null}
            />
        ) : null;
        const legendFirst = legendPosition === 'top' || legendPosition === 'left';
        const sideLegend = legendPosition === 'left' || legendPosition === 'right';
        const rootStyle =
            animationDuration !== undefined ? ({ ...style, '--eui-scatter-chart-duration': `${Math.max(0, animationDuration)}ms` } as React.CSSProperties) : style;
        const fontStyle = useMemo(
            () =>
                ({
                    '--eui-scatter-chart-axis-font': `${axisFontSize}px`,
                    '--eui-scatter-chart-value-font': `${valueLabelFontSize}px`,
                    ...(gridColor ? { '--eui-scatter-chart-grid-color': cssColor(gridColor) } : {}),
                    ...(axisColor ? { '--eui-scatter-chart-axis-color': cssColor(axisColor) } : {}),
                    ...(valueLabelColor ? { '--eui-scatter-chart-value-color': cssColor(valueLabelColor) } : {}),
                }) as React.CSSProperties,
            [axisFontSize, valueLabelFontSize, gridColor, axisColor, valueLabelColor],
        );
        const morph = pointCount <= morphLimit && !selection;
        const clickable = Boolean(onPointClick);
        const zoomed = zoomable && Boolean(currentViewport);
        const activeSeries = active ? layout?.series[active.series] : undefined;
        const selectionRect =
            selection && layout
                ? {
                      x: clamp(Math.min(selection.x0, selection.x1), layout.plot.left, layout.plot.right),
                      y: clamp(Math.min(selection.y0, selection.y1), layout.plot.top, layout.plot.bottom),
                      w: Math.abs(clamp(selection.x1, layout.plot.left, layout.plot.right) - clamp(selection.x0, layout.plot.left, layout.plot.right)),
                      h: Math.abs(clamp(selection.y1, layout.plot.top, layout.plot.bottom) - clamp(selection.y0, layout.plot.top, layout.plot.bottom)),
                  }
                : null;

        const plot = (
            <div className="eui-scatter-chart-frame">
                <div
                    ref={setPlotElement}
                    className={cn('eui-scatter-chart-plot', { 'eui-scatter-chart-interactive': interactive })}
                    style={{ height: `${chartHeight}px` }}
                    role={interactive ? 'group' : 'img'}
                    aria-roledescription={interactive ? (sizes.active ? 'bubble chart' : 'scatter chart') : undefined}
                    aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                    aria-describedby={interactive ? (target && tooltipContent ? tooltipId : hintId) : undefined}
                    tabIndex={interactive ? 0 : undefined}
                    onKeyDown={handleKeyDown}
                    onFocus={(event) => {
                        if (interactive && event.target === event.currentTarget && active === null) setActive(firstNavigable());
                    }}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node)) setActive(null);
                    }}
                >
                    {loading && <ScatterChartSkeleton />}
                    {!loading && !hasData && <div className="eui-scatter-chart-empty">{emptyMessage}</div>}
                    {layout && (
                        <svg
                            ref={setSvgElement}
                            className="eui-scatter-chart-svg"
                            style={fontStyle}
                            width={layout.width}
                            height={layout.height}
                            viewBox={`0 0 ${layout.width} ${layout.height}`}
                            aria-hidden="true"
                            focusable="false"
                        >
                            <defs>
                                <clipPath id={clipId}>
                                    <rect
                                        x={layout.plot.left}
                                        y={layout.plot.top}
                                        width={Math.max(0, layout.plot.right - layout.plot.left)}
                                        height={Math.max(0, layout.plot.bottom - layout.plot.top)}
                                    />
                                </clipPath>
                            </defs>
                            <ScatterChartBands bands={layout.bands} xBands={layout.xBands} plot={layout.plot} />
                            <ScatterChartAxis layout={layout} showGrid={showGrid} showXGrid={showXGrid} gridStyle={gridStyle} showAxisLine={showAxisLine} showZeroLines={showZeroLines} />
                            <ScatterChartReferenceLines references={layout.references} xReferences={layout.xReferences} plot={layout.plot} />
                            <ScatterChartPoints series={layout.series} clipId={clipId} focusSeries={focusSeries} />
                            <ScatterChartLabels labels={layout.labels} series={layout.series} focusSeries={focusSeries} />
                            <ScatterChartActive
                                plot={layout.plot}
                                crosshair={crosshair}
                                point={
                                    target && activeSeries ? { x: target.shape.x, y: target.shape.y, r: target.shape.r, color: target.shape.color, shape: activeSeries.marker } : null
                                }
                            />
                            {selectionRect && <rect className="eui-scatter-chart-selection" x={selectionRect.x} y={selectionRect.y} width={selectionRect.w} height={selectionRect.h} />}
                            <rect
                                className={cn('eui-scatter-chart-hit', { 'eui-scatter-chart-hit-zoom': zoomable, 'eui-scatter-chart-hit-point': Boolean(target) && clickable })}
                                x={layout.plot.left}
                                y={layout.plot.top}
                                width={Math.max(0, layout.plot.right - layout.plot.left)}
                                height={Math.max(0, layout.plot.bottom - layout.plot.top)}
                                onPointerMove={(event) => {
                                    const point = localPoint(event);
                                    if (selection && selection.pointerId === event.pointerId) {
                                        setSelection({ ...selection, x1: point.x, y1: point.y });
                                        return;
                                    }
                                    pointerRef.current = tooltipFollowPointer && event.pointerType !== 'touch' ? { x: event.clientX, y: event.clientY } : null;
                                    setActive(pick(point.x, point.y));
                                    repositionRef.current?.();
                                }}
                                onPointerDown={(event) => {
                                    const point = localPoint(event);
                                    suppressClickRef.current = false;
                                    if (zoomable && event.button === 0 && event.pointerType !== 'touch') {
                                        event.currentTarget.setPointerCapture(event.pointerId);
                                        setSelection({ x0: point.x, y0: point.y, x1: point.x, y1: point.y, pointerId: event.pointerId });
                                    }
                                    setActive(pick(point.x, point.y));
                                }}
                                onPointerUp={(event) => {
                                    if (!selection || selection.pointerId !== event.pointerId) return;
                                    setSelection(null);
                                    finishSelection(localPoint(event), selection);
                                }}
                                onPointerCancel={() => setSelection(null)}
                                onPointerLeave={(event) => {
                                    pointerRef.current = null;
                                    if (event.pointerType === 'mouse' && !selection) setActive(null);
                                }}
                                onClick={(event) => {
                                    if (suppressClickRef.current) {
                                        suppressClickRef.current = false;
                                        return;
                                    }
                                    const point = localPoint(event);
                                    selectTarget(pick(point.x, point.y));
                                }}
                            />
                        </svg>
                    )}
                    {zoomed && layout && (
                        <button type="button" className="eui-scatter-chart-reset" onClick={() => updateViewport(null)}>
                            Reset zoom
                        </button>
                    )}
                </div>
            </div>
        );

        return (
            <div
                ref={setRefs}
                {...rest}
                style={rootStyle}
                aria-busy={loading || undefined}
                className={cn(
                    'eui-scatter-chart',
                    `eui-scatter-chart-legend-${legendPosition}`,
                    {
                        'eui-scatter-chart-animate': animate,
                        'eui-scatter-chart-morph': animate && morph,
                        'eui-scatter-chart-clickable': clickable,
                        'eui-scatter-chart-zoomable': zoomable,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-scatter-chart-body">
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
                        {`${navHint}${prepared.length > 1 ? seriesHint : ''}${clickable ? clickHint : ''}${zoomable ? zoomHint : ''}${trendText ? ` ${trendText}` : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && (
                    <ScatterChartDataTable
                        caption={summary}
                        series={prepared}
                        limit={accessibleTableLimit}
                        xHeader={xHeader}
                        yHeader={yHeader}
                        sizeHeader={sizeHeader}
                        formatX={fmtX}
                        formatY={fmtY}
                        formatSize={fmtSize}
                    />
                )}
                <ScatterChartTooltip
                    svg={svgElement}
                    anchor={tooltipContent && target ? { x: target.shape.x, y: target.shape.y - target.shape.r } : null}
                    pointerRef={pointerRef}
                    repositionRef={repositionRef}
                    id={tooltipId}
                >
                    {tooltipContent}
                </ScatterChartTooltip>
            </div>
        );
    },
);

ScatterChart.displayName = 'ScatterChart';

export { ScatterChart };
