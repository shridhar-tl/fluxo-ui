import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './line-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import type { ChartAxisLabelItem, ChartAxisLabelRenderer } from '../chart-axis-labels/chart-axis-labels-types';
import { defaultAxisImageSize, fitAxisImageSize, resolveAxisImage } from '../chart-axis-labels/chart-axis-labels-utils';
import { ChartAxisLabels } from '../chart-axis-labels/ChartAxisLabels';
import { cssColor, paletteColor } from './line-chart-colors';
import { plotSeries, prepareData, resolveXAxisType, resolveXValue, type PlottedSeries, type PreparedData } from './line-chart-data';
import { buildLineChartLayout, defaultAxisFontSize, defaultValueFontSize, type LineChartLayout, type ResolvedSeriesStyle } from './line-chart-layout';
import { nearestIndex } from './line-chart-sampling';
import { createNumberFormatter, createTickFormatter, isFiniteNumber } from './line-chart-scale';
import { formatTime, formatTimeTick, resolveTimeZone, timeResolution, type TimeTick } from './line-chart-time';
import type {
    LineChartColor,
    LineChartIndexInfo,
    LineChartPointInfo,
    LineChartProps,
    LineChartReferenceBand,
    LineChartReferenceLine,
    LineChartXRange,
    LineChartXReferenceBand,
    LineChartXReferenceLine,
} from './line-chart-types';
import { LineChartActive, type ActivePointShape } from './LineChartActive';
import { LineChartAxis } from './LineChartAxis';
import { LineChartDataTable } from './LineChartDataTable';
import { LineChartDefs } from './LineChartDefs';
import { LineChartLabels } from './LineChartLabels';
import { LineChartLegend, type LineChartLegendItem } from './LineChartLegend';
import { LineChartMarkers } from './LineChartMarkers';
import { LineChartNavigator } from './LineChartNavigator';
import { LineChartBands, LineChartReferenceLines } from './LineChartReferences';
import { LineChartSeriesLayer } from './LineChartSeriesLayer';
import { LineChartSkeleton } from './LineChartSkeleton';
import { LineChartTooltip, type TooltipPointer } from './LineChartTooltip';
import { LineChartTooltipContent, type TooltipRow } from './LineChartTooltipContent';
import { useLineChartSize } from './use-line-chart-size';

const noReferenceLines: LineChartReferenceLine[] = [];
const noReferenceBands: LineChartReferenceBand[] = [];
const noXReferenceLines: LineChartXReferenceLine[] = [];
const noXReferenceBands: LineChartXReferenceBand[] = [];
const noHidden: string[] = [];
const missingText = 'No data';
const indexHint = 'Use the left and right arrow keys to move between points, Page Up and Page Down to jump, Home and End to go to the first or last point.';
const nearestHint = ' Use the up and down arrow keys to move between series.';
const clickHint = ' Press Enter to select.';
const zoomHint = ' Press plus or minus to zoom and Escape to reset the zoom.';
const dragThreshold = 8;
const valuedSearchLimit = 64;
const wheelZoomIn = 0.8;
const morphLimit = 1500;

interface ActiveState {
    pos: number;
    seriesPos: number | null;
}

interface DragSelection {
    start: number;
    end: number;
    pointerId: number;
}

interface ActiveTarget {
    pos: number;
    info: LineChartIndexInfo;
    rows: TooltipRow[];
    anchor: { x: number; y: number };
    points: ActivePointShape[];
}

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
const customLabelTextRow = (font: number) => font + 8;
const customLabelDefaultHeight = 40;
const customLabelTextWidth = 64;

const fullDomainOf = (prepared: PreparedData, xMin: number | undefined, xMax: number | undefined): { from: number; to: number } => {
    const { xs, xType } = prepared;
    const n = xs.length;
    if (xType === 'category') return { from: 0, to: Math.max(0, n - 1) };
    let from = isFiniteNumber(xMin) ? xMin : n ? xs[0] : 0;
    let to = isFiniteNumber(xMax) ? xMax : n ? xs[n - 1] : 1;
    if (to < from) [from, to] = [to, from];
    return { from, to };
};

const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
    (
        {
            data,
            series,
            mode = 'normal',
            height,
            xAxisType = 'auto',
            yScale = 'linear',
            curve = 'linear',
            lineWidth = 2,
            lineStyle = 'solid',
            area,
            areaFill = 'gradient',
            areaOpacity = 0.2,
            areaBaseline = 0,
            connectNulls = false,
            markers = 'auto',
            markerShape = 'circle',
            markerSize = 6,
            min,
            max,
            secondaryMin,
            secondaryMax,
            includeZero,
            xMin,
            xMax,
            tickCount,
            integerTicks = false,
            xTickCount,
            showGrid = true,
            showXGrid = false,
            gridStyle = 'solid',
            showYAxis = true,
            showXAxis = true,
            showAxisLine = true,
            showZeroLine = true,
            axisFontSize = defaultAxisFontSize,
            valueLabelFontSize = defaultValueFontSize,
            gridColor,
            axisColor,
            valueLabelColor,
            xLabelRotation = 'auto',
            xLabelSize,
            xImageSize = defaultAxisImageSize,
            xImageShape = 'circle',
            showXImageLabel = false,
            renderXLabel,
            yAxisLabel,
            xAxisLabel,
            secondaryAxisLabel,
            valueLabels = 'none',
            endLabels = false,
            showLegend,
            legendPosition = 'top',
            legendAlign,
            legendToggleable,
            hiddenSeries,
            defaultHiddenSeries = noHidden,
            onHiddenSeriesChange,
            highlightOnLegendHover = true,
            dimOnHover = true,
            referenceLines = noReferenceLines,
            referenceBands = noReferenceBands,
            xReferenceLines = noXReferenceLines,
            xReferenceBands = noXReferenceBands,
            tooltipMode = 'index',
            tooltipSort = 'none',
            tooltipShowTotal,
            tooltipFollowPointer = false,
            crosshair = 'x',
            zoomable = false,
            xRange,
            defaultXRange = null,
            onXRangeChange,
            showNavigator = false,
            navigatorHeight = 48,
            downsample = true,
            timeZone = 'UTC',
            locale = 'en-US',
            getPointColor,
            formatValue,
            formatLabel,
            formatTick,
            formatSecondaryTick,
            formatX,
            formatXTick,
            renderTooltip,
            onPointClick,
            onIndexClick,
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
        const [innerRange, setInnerRange] = useState<LineChartXRange | null>(defaultXRange);
        const [active, setActiveState] = useState<ActiveState | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const [selection, setSelection] = useState<DragSelection | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const suppressClickRef = useRef(false);
        const { width, height: plotHeight } = useLineChartSize(plotElement, initialWidth);
        const fillHeight = height === 'fill';
        const uid = useStableId();
        const defsId = `eui-line-chart-${uid}`;
        const clipId = `${defsId}-clip`;
        const tooltipId = `${defsId}-tip`;
        const hintId = `${defsId}-hint`;
        const hidden = hiddenSeries ?? innerHidden;
        const range = xRange !== undefined ? xRange : innerRange;
        const nearestMode = tooltipMode === 'nearest';
        const zone = useMemo(() => resolveTimeZone(timeZone), [timeZone]);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const setActive = useCallback((next: ActiveState | null) => {
            setActiveState((prev) => (prev === next || (prev && next && prev.pos === next.pos && prev.seriesPos === next.seriesPos) ? prev : next));
        }, []);

        const xType = useMemo(() => resolveXAxisType(data, xAxisType), [data, xAxisType]);
        const prepared = useMemo(() => prepareData(data, series, xType, yScale), [data, series, xType, yScale]);
        const visiblePrepared = useMemo(() => prepared.series.filter((s) => !hidden.includes(s.series.key)), [prepared, hidden]);
        const plotted = useMemo<PlottedSeries[]>(() => plotSeries(prepared, visiblePrepared, mode), [prepared, visiblePrepared, mode]);

        const styles = useMemo<ResolvedSeriesStyle[]>(
            () =>
                plotted.map(({ prepared: p }) => {
                    const s = p.series;
                    return {
                        color: s.color ?? paletteColor(p.index),
                        curve: s.curve ?? curve,
                        lineWidth: Math.max(0.5, s.lineWidth ?? lineWidth),
                        lineStyle: s.lineStyle ?? lineStyle,
                        area: s.area ?? area ?? mode !== 'normal',
                        areaOpacity: clamp(s.areaOpacity ?? areaOpacity, 0, 1),
                        marker: s.marker ?? markerShape,
                        markerSize: Math.max(2, s.markerSize ?? markerSize),
                        connectNulls: s.connectNulls ?? connectNulls,
                        opacity: clamp(s.opacity ?? 1, 0.05, 1),
                        valueLabels: s.valueLabels ?? valueLabels,
                    };
                }),
            [plotted, curve, lineWidth, lineStyle, area, mode, areaOpacity, markerShape, markerSize, connectNulls, valueLabels],
        );

        const hasData = useMemo(() => plotted.some((s) => s.prepared.values.some((v) => !Number.isNaN(v))), [plotted]);
        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const tickFormatter = useMemo(() => createTickFormatter(locale), [locale]);
        const format = useCallback((value: number, info?: LineChartPointInfo) => (formatValue ? formatValue(value, info) : numberFormat(value)), [formatValue, numberFormat]);
        const yTickFormat = useMemo(() => formatTick ?? (mode === 'percent' ? (value: number) => `${tickFormatter(value)}%` : tickFormatter), [formatTick, mode, tickFormatter]);
        const secondaryTickFormat = formatSecondaryTick ?? tickFormatter;
        const resolution = useMemo(() => timeResolution(prepared.minGap), [prepared.minGap]);

        const xTickFormat = useCallback(
            (value: number, tick: TimeTick | null) => {
                if (formatXTick) return formatXTick(value);
                if (xType === 'time' && tick) return formatTimeTick(tick, locale, zone);
                return tickFormatter(value);
            },
            [formatXTick, xType, locale, zone, tickFormatter],
        );

        const titleFor = useCallback(
            (position: number): string => {
                const datumIndex = prepared.order[position];
                const datum = data[datumIndex];
                if (!datum) return '';
                if (formatX) return formatX(datum, datumIndex);
                if (datum.label !== undefined) return datum.label;
                if (xType === 'time') return formatTime(prepared.xs[position], resolution, locale, zone);
                if (xType === 'linear') return numberFormat(prepared.xs[position]);
                return datum.x instanceof Date ? formatTime(datum.x.getTime(), 'day', locale, zone) : String(datum.x);
            },
            [prepared, data, formatX, xType, resolution, locale, zone, numberFormat],
        );

        const categoryTick = useCallback(
            (position: number) => (formatXTick ? formatXTick(prepared.order[position]) : titleFor(position)),
            [formatXTick, prepared, titleFor],
        );

        const rangeValueText = useCallback(
            (value: number) => {
                if (xType === 'category') {
                    const position = clamp(Math.round(value), 0, Math.max(0, prepared.xs.length - 1));
                    return prepared.xs.length ? titleFor(position) : '';
                }
                if (xType === 'time') return formatTime(value, resolution, locale, zone);
                return numberFormat(value);
            },
            [xType, prepared, titleFor, resolution, locale, zone, numberFormat],
        );

        const infoFor = useCallback(
            (position: number, s: PlottedSeries): LineChartPointInfo => {
                const datumIndex = prepared.order[position];
                const share = s.shares ? s.shares[position] : Number.NaN;
                return { datum: data[datumIndex], datumIndex, series: s.prepared.series, value: s.prepared.values[position], share: Number.isNaN(share) ? null : share };
            },
            [prepared, data],
        );

        const labelFor = useCallback(
            (position: number, s: PlottedSeries) => {
                const info = infoFor(position, s);
                if (!formatLabel && mode === 'percent' && s.lower) return `${Math.round(s.upper[position] - s.lower[position])}%`;
                return formatLabel ? formatLabel(info.value, info) : format(info.value, info);
            },
            [infoFor, formatLabel, mode, format],
        );

        const pointColor = useMemo(
            () => (getPointColor ? (position: number, s: PlottedSeries): LineChartColor | undefined => getPointColor(infoFor(position, s)) : null),
            [getPointColor, infoFor],
        );

        const xReferenceInputs = useMemo(
            () => xReferenceLines.map((line) => ({ x: resolveXValue(line.x, prepared), label: line.label, color: line.color, lineStyle: line.lineStyle })),
            [xReferenceLines, prepared],
        );
        const xBandInputs = useMemo(
            () => xReferenceBands.map((band) => ({ from: resolveXValue(band.from, prepared), to: resolveXValue(band.to, prepared), label: band.label, color: band.color })),
            [xReferenceBands, prepared],
        );
        const xMinValue = xMin === undefined ? undefined : resolveXValue(xMin, prepared);
        const xMaxValue = xMax === undefined ? undefined : resolveXValue(xMax, prepared);
        const fullDomain = useMemo(() => fullDomainOf(prepared, xMinValue, xMaxValue), [prepared, xMinValue, xMaxValue]);

        const hasXImages = useMemo(() => xType === 'category' && data.some((datum) => datum.image !== undefined && datum.image !== null), [xType, data]);
        const customXLabels = showXAxis && (hasXImages || Boolean(renderXLabel));
        const requestedXImageSize = Math.max(12, xImageSize);
        const xImageTextRow = hasXImages && showXImageLabel ? customLabelTextRow(axisFontSize) : 0;
        const customXSize = !customXLabels ? null : (xLabelSize ?? (hasXImages ? requestedXImageSize + 10 + xImageTextRow : customLabelDefaultHeight));
        const customXSpacing = hasXImages ? (showXImageLabel ? Math.max(requestedXImageSize, customLabelTextWidth) : requestedXImageSize) : null;

        const chartHeight = Math.max(80, height === 'fill' ? plotHeight : (height ?? 280));
        const ready = hasData && !loading && width > 0 && (!fillHeight || plotHeight > 0);
        const resolvedIncludeZero = includeZero ?? (mode !== 'normal' || styles.some((s) => s.area));

        const layout = useMemo<LineChartLayout | null>(
            () =>
                ready
                    ? buildLineChartLayout({
                          prepared,
                          plotted,
                          styles,
                          mode,
                          width,
                          height: chartHeight,
                          range,
                          xMin: xMinValue,
                          xMax: xMaxValue,
                          yScale,
                          includeZero: resolvedIncludeZero,
                          areaBaseline,
                          min,
                          max,
                          secondaryMin,
                          secondaryMax,
                          tickCount,
                          integerTicks,
                          xTickCount,
                          showYAxis,
                          showXAxis,
                          axisFontSize,
                          valueFontSize: valueLabelFontSize,
                          xLabelRotation,
                          customXSize,
                          customXSpacing,
                          yAxisLabel,
                          xAxisLabel,
                          secondaryAxisLabel,
                          endLabels,
                          markers,
                          downsample,
                          referenceLines,
                          referenceBands,
                          xReferenceLines: xReferenceInputs,
                          xReferenceBands: xBandInputs,
                          timeZone: zone,
                          formatTick: yTickFormat,
                          formatSecondaryTick: secondaryTickFormat,
                          formatXTick: xTickFormat,
                          categoryLabel: categoryTick,
                          formatLabel: labelFor,
                          pointColor,
                      })
                    : null,
            [
                ready,
                prepared,
                plotted,
                styles,
                mode,
                width,
                chartHeight,
                range,
                xMinValue,
                xMaxValue,
                yScale,
                resolvedIncludeZero,
                areaBaseline,
                min,
                max,
                secondaryMin,
                secondaryMax,
                tickCount,
                integerTicks,
                xTickCount,
                showYAxis,
                showXAxis,
                axisFontSize,
                valueLabelFontSize,
                xLabelRotation,
                customXSize,
                customXSpacing,
                yAxisLabel,
                xAxisLabel,
                secondaryAxisLabel,
                endLabels,
                markers,
                downsample,
                referenceLines,
                referenceBands,
                xReferenceInputs,
                xBandInputs,
                zone,
                yTickFormat,
                secondaryTickFormat,
                xTickFormat,
                categoryTick,
                labelFor,
                pointColor,
            ],
        );

        const hasValue = useCallback((position: number) => plotted.some((s) => !Number.isNaN(s.prepared.values[position])), [plotted]);

        const findValued = useCallback(
            (position: number): number => {
                if (!layout) return position;
                if (hasValue(position)) return position;
                for (let step = 1; step <= valuedSearchLimit; step++) {
                    const before = position - step;
                    const after = position + step;
                    if (before >= layout.firstVisible && hasValue(before)) return before;
                    if (after <= layout.lastVisible && hasValue(after)) return after;
                }
                return position;
            },
            [layout, hasValue],
        );

        const resolveTarget = useCallback(
            (state: ActiveState | null): ActiveTarget | null => {
                if (!layout || !state) return null;
                const { pos } = state;
                if (pos < 0 || pos >= prepared.xs.length) return null;
                const datumIndex = prepared.order[pos];
                const datum = data[datumIndex];
                if (!datum) return null;
                const x = layout.xToPixel(prepared.xs[pos]);
                const rows: TooltipRow[] = [];
                const points: ActivePointShape[] = [];
                let total = 0;
                let top = Number.POSITIVE_INFINITY;
                plotted.forEach((s, j) => {
                    const value = s.prepared.values[pos];
                    if (Number.isNaN(value)) return;
                    if (nearestMode && state.seriesPos !== null && state.seriesPos !== j) return;
                    const info = infoFor(pos, s);
                    const style = styles[j];
                    const color = pointColor?.(pos, s) ?? style.color;
                    const y = layout.valueToPixel(s.upper[pos], s.secondary);
                    rows.push({ info, color, lineStyle: style.lineStyle, area: style.area });
                    points.push({ id: `${s.prepared.series.key}-a`, x, y, color, shape: style.marker, size: style.markerSize });
                    total += value;
                    top = Math.min(top, y);
                });
                const point = nearestMode && rows.length === 1 ? rows[0].info : null;
                return {
                    pos,
                    info: { datum, datumIndex, points: rows.map((row) => row.info), point, total },
                    rows,
                    anchor: { x, y: Number.isFinite(top) ? Math.max(layout.plot.top, top) : layout.plot.top },
                    points,
                };
            },
            [layout, prepared, data, plotted, nearestMode, infoFor, styles, pointColor],
        );

        const target = useMemo(() => resolveTarget(active), [resolveTarget, active]);

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const hoverKey = target ? `${target.pos}:${target.info.point?.series.key ?? ''}` : '';
        const hoverInfoRef = useRef<LineChartIndexInfo | null>(null);
        hoverInfoRef.current = target?.info ?? null;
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

        const updateRange = useCallback(
            (next: LineChartXRange | null) => {
                if (xRange === undefined) setInnerRange(next);
                onXRangeChange?.(next);
            },
            [xRange, onXRangeChange],
        );

        const minSpan = useMemo(() => {
            if (xType === 'category') return 1;
            const full = fullDomain.to - fullDomain.from;
            const gap = Number.isFinite(prepared.minGap) ? prepared.minGap * 2 : full / 1000;
            return Math.max(gap, full / 100000) || 1;
        }, [xType, fullDomain, prepared.minGap]);

        const applyRange = useCallback(
            (from: number, to: number) => {
                let a = Math.min(from, to);
                let b = Math.max(from, to);
                if (xType === 'category') {
                    a = Math.round(a);
                    b = Math.round(b);
                    if (b - a < 1) b = a + 1;
                } else if (b - a < minSpan) {
                    const center = (a + b) / 2;
                    a = center - minSpan / 2;
                    b = center + minSpan / 2;
                }
                const span = b - a;
                if (a < fullDomain.from) {
                    a = fullDomain.from;
                    b = a + span;
                }
                if (b > fullDomain.to) {
                    b = fullDomain.to;
                    a = Math.max(fullDomain.from, b - span);
                }
                if (a <= fullDomain.from && b >= fullDomain.to) {
                    updateRange(null);
                    return;
                }
                updateRange({ from: a, to: b });
            },
            [xType, minSpan, fullDomain, updateRange],
        );

        const currentWindow = useCallback((): { from: number; to: number } => {
            if (!layout) return fullDomain;
            if (xType === 'category') return { from: layout.domainFrom + 0.5, to: layout.domainTo - 0.5 };
            return { from: layout.domainFrom, to: layout.domainTo };
        }, [layout, xType, fullDomain]);

        const zoomBy = useCallback(
            (factor: number, center?: number) => {
                const { from, to } = currentWindow();
                const mid = center ?? (from + to) / 2;
                applyRange(mid - (mid - from) * factor, mid + (to - mid) * factor);
            },
            [currentWindow, applyRange],
        );

        const pixelToX = useCallback(
            (px: number) => (layout ? layout.domainFrom + ((px - layout.plot.left) / Math.max(1, layout.plot.right - layout.plot.left)) * (layout.domainTo - layout.domainFrom) : 0),
            [layout],
        );

        const pick = useCallback(
            (px: number, py: number): ActiveState | null => {
                if (!layout || !prepared.xs.length) return null;
                const pos = findValued(nearestIndex(prepared.xs, pixelToX(px), layout.firstVisible, layout.lastVisible));
                if (!nearestMode) return { pos, seriesPos: null };
                let best: number | null = null;
                let distance = Number.POSITIVE_INFINITY;
                plotted.forEach((s, j) => {
                    if (Number.isNaN(s.prepared.values[pos])) return;
                    const d = Math.abs(layout.valueToPixel(s.upper[pos], s.secondary) - py);
                    if (d < distance) {
                        distance = d;
                        best = j;
                    }
                });
                return { pos, seriesPos: best };
            },
            [layout, prepared, findValued, pixelToX, nearestMode, plotted],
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
                if (resolved.info.point && onPointClick) {
                    onPointClick(resolved.info.point);
                    return;
                }
                if (onIndexClick) {
                    onIndexClick(resolved.info);
                    return;
                }
                if (onPointClick && resolved.info.points.length === 1) onPointClick(resolved.info.points[0]);
            },
            [resolveTarget, setActive, onPointClick, onIndexClick],
        );

        const axisLabelState = useCallback(
            (item: ChartAxisLabelItem): ActiveState | null => {
                const tick = layout?.xTicks[item.index];
                return tick ? { pos: tick.value, seriesPos: null } : null;
            },
            [layout],
        );
        const hoverAxisLabel = useCallback((item: ChartAxisLabelItem) => setActive(axisLabelState(item)), [setActive, axisLabelState]);
        const clearActive = useCallback(() => setActive(null), [setActive]);
        const clickAxisLabel = useCallback((item: ChartAxisLabelItem) => selectTarget(axisLabelState(item)), [selectTarget, axisLabelState]);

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

        const moveTo = useCallback(
            (pos: number, seriesPos: number | null) => {
                if (!layout) return;
                const n = prepared.xs.length;
                const next = clamp(pos, 0, n - 1);
                if (range && (next < layout.firstVisible || next > layout.lastVisible)) {
                    const { from, to } = currentWindow();
                    const span = to - from;
                    const x = prepared.xs[next];
                    const start = next < layout.firstVisible ? x : x - span;
                    applyRange(start, start + span);
                }
                let resolvedSeries = seriesPos;
                if (nearestMode && (resolvedSeries === null || Number.isNaN(plotted[resolvedSeries]?.prepared.values[next] ?? Number.NaN))) {
                    const index = plotted.findIndex((s) => !Number.isNaN(s.prepared.values[next]));
                    resolvedSeries = index >= 0 ? index : null;
                }
                setActive({ pos: next, seriesPos: nearestMode ? resolvedSeries : null });
            },
            [layout, prepared, range, currentWindow, applyRange, nearestMode, plotted, setActive],
        );

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!layout || event.target !== event.currentTarget) return;
            pointerRef.current = null;
            const visibleCount = layout.lastVisible - layout.firstVisible + 1;
            const current = active?.pos ?? null;
            if (event.key === 'Escape') {
                if (active !== null) {
                    event.preventDefault();
                    setActive(null);
                } else if (zoomable && range) {
                    event.preventDefault();
                    updateRange(null);
                }
                return;
            }
            if ((event.key === 'Enter' || event.key === ' ') && active !== null) {
                event.preventDefault();
                selectTarget(active);
                return;
            }
            if (zoomable && (event.key === '+' || event.key === '=' || event.key === '-' || event.key === '_')) {
                event.preventDefault();
                const center = current !== null ? prepared.xs[current] : undefined;
                zoomBy(event.key === '-' || event.key === '_' ? 1 / 0.5 : 0.5, center);
                return;
            }
            const jump = Math.max(1, Math.round(visibleCount / 10));
            const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageDown: jump, PageUp: -jump };
            if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                moveTo(findValued(event.key === 'Home' ? layout.firstVisible : layout.lastVisible), active?.seriesPos ?? null);
                return;
            }
            if (steps[event.key] !== undefined) {
                event.preventDefault();
                if (current === null) {
                    moveTo(findValued(layout.firstVisible), null);
                    return;
                }
                let next = current + steps[event.key];
                const direction = Math.sign(steps[event.key]);
                let guard = 0;
                while (next > 0 && next < prepared.xs.length - 1 && !hasValue(next) && guard < valuedSearchLimit) {
                    next += direction;
                    guard++;
                }
                moveTo(next, active?.seriesPos ?? null);
                return;
            }
            if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && nearestMode && current !== null) {
                event.preventDefault();
                const candidates = plotted
                    .map((s, j) => ({ j, v: s.upper[current], missing: Number.isNaN(s.prepared.values[current]) }))
                    .filter((c) => !c.missing)
                    .sort((a, b) => b.v - a.v);
                if (!candidates.length) return;
                const index = candidates.findIndex((c) => c.j === active?.seriesPos);
                const nextIndex = clamp(index + (event.key === 'ArrowUp' ? -1 : 1), 0, candidates.length - 1);
                setActive({ pos: current, seriesPos: candidates[index < 0 ? 0 : nextIndex].j });
            }
        };

        const wheelRef = useRef({ layout, pixelToX, zoomBy });
        useEffect(() => {
            wheelRef.current = { layout, pixelToX, zoomBy };
        }, [layout, pixelToX, zoomBy]);

        useEffect(() => {
            if (!zoomable || !svgElement) return;
            const onWheel = (event: WheelEvent) => {
                const latest = wheelRef.current;
                if (!(event.ctrlKey || event.metaKey) || !latest.layout) return;
                event.preventDefault();
                const rect = svgElement.getBoundingClientRect();
                const center = latest.pixelToX(clamp(event.clientX - rect.left, latest.layout.plot.left, latest.layout.plot.right));
                latest.zoomBy(event.deltaY < 0 ? wheelZoomIn : 1 / wheelZoomIn, center);
            };
            svgElement.addEventListener('wheel', onWheel, { passive: false });
            return () => svgElement.removeEventListener('wheel', onWheel);
        }, [zoomable, svgElement]);

        const legendItems = useMemo<LineChartLegendItem[]>(
            () =>
                series.map((s, index) => ({
                    key: s.key,
                    label: s.label,
                    color: s.color ?? paletteColor(index),
                    hidden: hidden.includes(s.key),
                    lineStyle: s.lineStyle ?? lineStyle,
                    area: s.area ?? area ?? mode !== 'normal',
                })),
            [series, hidden, lineStyle, area, mode],
        );

        const navigatorColors = useMemo(() => styles.map((s) => s.color), [styles]);
        const onNavigatorChange = useCallback(
            (from: number, to: number) => (xType === 'category' ? applyRange(from + 0.5, to - 0.5) : applyRange(from, to)),
            [xType, applyRange],
        );

        const multiSeries = series.length > 1;

        const xAxisImageSize = layout?.customXLabels ? fitAxisImageSize(requestedXImageSize, Number.POSITIVE_INFINITY, layout.xLabelSlot.height - xImageTextRow) : requestedXImageSize;
        const activeXPosition = target?.pos ?? null;

        const xAxisLabelItems = useMemo<ChartAxisLabelItem[]>(() => {
            if (!layout?.customXLabels) return [];
            const categorical = xType === 'category';
            const slot = layout.xLabelSlot;
            const items: ChartAxisLabelItem[] = [];
            layout.xTicks.forEach((tick, i) => {
                if (!tick.showLabel) return;
                const datum = categorical ? data[prepared.order[tick.value]] : undefined;
                items.push({
                    key: `x${tick.value}`,
                    index: i,
                    left: tick.position - slot.width / 2,
                    top: slot.top,
                    width: slot.width,
                    height: slot.height,
                    side: 'bottom',
                    text: tick.fullLabel,
                    image: datum ? resolveAxisImage(datum.image, tick.fullLabel, xImageShape) : null,
                    active: categorical && activeXPosition === tick.value,
                });
            });
            return items;
        }, [layout, xType, data, prepared, xImageShape, activeXPosition]);

        const renderAxisLabel = useMemo<ChartAxisLabelRenderer | undefined>(
            () =>
                renderXLabel && layout
                    ? (item, renderDefault) => {
                          const tick = layout.xTicks[item.index];
                          const categorical = xType === 'category';
                          const datumIndex = categorical ? (prepared.order[tick.value] ?? null) : null;
                          return renderXLabel({
                              value: tick.value,
                              label: item.text,
                              datum: datumIndex === null ? null : (data[datumIndex] ?? null),
                              datumIndex,
                              image: item.image,
                              imageSize: xAxisImageSize,
                              width: item.width,
                              height: item.height,
                              major: tick.major,
                              active: item.active,
                              renderDefault,
                          });
                      }
                    : undefined,
            [renderXLabel, layout, xType, prepared, data, xAxisImageSize],
        );

        const axisLabelStyle = useMemo(
            () =>
                ({
                    '--eui-chart-axis-label-font': `${axisFontSize}px`,
                    ...(axisColor ? { '--eui-chart-axis-label-color': cssColor(axisColor) } : {}),
                }) as React.CSSProperties,
            [axisFontSize, axisColor],
        );
        const activeText = target
            ? `${titleFor(target.pos)}: ${target.rows.map(({ info }) => `${multiSeries ? `${info.series.label} ` : ''}${format(info.value, info)}`).join(', ') || missingText}`
            : '';
        const summary = ariaLabel ?? `Line chart with ${prepared.xs.length} ${prepared.xs.length === 1 ? 'point' : 'points'} and ${visiblePrepared.length} series`;

        const tooltipContent =
            target && tooltipMode !== 'none' && target.rows.length ? (
                renderTooltip ? (
                    renderTooltip(target.info)
                ) : (
                    <LineChartTooltipContent
                        title={titleFor(target.pos)}
                        rows={target.rows}
                        total={target.info.total}
                        mode={mode}
                        sort={tooltipSort}
                        showTotal={tooltipShowTotal ?? mode !== 'normal'}
                        format={format}
                    />
                )
            ) : null;

        const interactive = Boolean(layout);
        const legendVisible = (showLegend ?? multiSeries) && series.length > 0;
        const highlightSeries = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : null;
        const hoverSeries = dimOnHover && nearestMode && target?.info.point ? target.info.point.series.key : null;
        const focusSeries = highlightSeries ?? hoverSeries;
        const legend = legendVisible ? (
            <LineChartLegend
                items={legendItems}
                toggleable={legendToggleable ?? multiSeries}
                label="Series"
                onToggle={toggleSeries}
                onHighlight={highlightOnLegendHover ? setHighlighted : null}
            />
        ) : null;
        const legendFirst = legendPosition === 'top' || legendPosition === 'left';
        const sideLegend = legendPosition === 'left' || legendPosition === 'right';
        const rootStyle =
            animationDuration !== undefined ? ({ ...style, '--eui-line-chart-duration': `${Math.max(0, animationDuration)}ms` } as React.CSSProperties) : style;
        const fontStyle = useMemo(
            () =>
                ({
                    '--eui-line-chart-axis-font': `${axisFontSize}px`,
                    '--eui-line-chart-value-font': `${valueLabelFontSize}px`,
                    ...(gridColor ? { '--eui-line-chart-grid-color': cssColor(gridColor) } : {}),
                    ...(axisColor ? { '--eui-line-chart-axis-color': cssColor(axisColor) } : {}),
                    ...(valueLabelColor ? { '--eui-line-chart-value-color': cssColor(valueLabelColor) } : {}),
                }) as React.CSSProperties,
            [axisFontSize, valueLabelFontSize, gridColor, axisColor, valueLabelColor],
        );
        const morph = layout && !zoomable && !showNavigator ? layout.series.every((s) => s.pointCount <= morphLimit) : false;
        const clickable = Boolean(onPointClick || onIndexClick);
        const zoomed = zoomable && range !== null && range !== undefined;
        const plotWidth = layout ? layout.plot.right - layout.plot.left : 0;
        const navigatorFull = xType === 'category' ? { from: fullDomain.from - 0.5, to: fullDomain.to + 0.5 } : fullDomain;
        const navigatorWindow = layout ? { from: layout.domainFrom, to: layout.domainTo } : navigatorFull;
        const selectionRect =
            selection && layout
                ? {
                      x: clamp(Math.min(selection.start, selection.end), layout.plot.left, layout.plot.right),
                      w: Math.abs(clamp(selection.end, layout.plot.left, layout.plot.right) - clamp(selection.start, layout.plot.left, layout.plot.right)),
                  }
                : null;

        const plot = (
            <div className="eui-line-chart-frame">
                <div
                    ref={setPlotElement}
                    className={cn('eui-line-chart-plot', { 'eui-line-chart-interactive': interactive })}
                    style={fillHeight ? undefined : { height: `${chartHeight}px` }}
                    role={interactive ? 'group' : 'img'}
                    aria-roledescription={interactive ? 'line chart' : undefined}
                    aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                    aria-describedby={interactive ? (target && tooltipContent ? tooltipId : hintId) : undefined}
                    tabIndex={interactive ? 0 : undefined}
                    onKeyDown={handleKeyDown}
                    onFocus={(event) => {
                        if (interactive && event.target === event.currentTarget && active === null && layout) moveTo(findValued(layout.firstVisible), null);
                    }}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node)) setActive(null);
                    }}
                >
                    {loading && <LineChartSkeleton />}
                    {!loading && !hasData && <div className="eui-line-chart-empty">{emptyMessage}</div>}
                    {layout && (
                        <svg
                            ref={setSvgElement}
                            className="eui-line-chart-svg"
                            style={fontStyle}
                            width={layout.width}
                            height={layout.height}
                            viewBox={`0 0 ${layout.width} ${layout.height}`}
                            aria-hidden="true"
                            focusable="false"
                        >
                            <LineChartDefs id={defsId} clipId={clipId} plot={layout.plot} series={layout.series} gradient={areaFill === 'gradient'} />
                            <LineChartBands bands={layout.bands} xBands={layout.xBands} plot={layout.plot} />
                            <LineChartAxis layout={layout} showGrid={showGrid} showXGrid={showXGrid} gridStyle={gridStyle} showAxisLine={showAxisLine} showZeroLine={showZeroLine} />
                            <LineChartSeriesLayer series={layout.series} defsId={defsId} clipId={clipId} areaFill={areaFill} focusSeries={focusSeries} />
                            <LineChartReferenceLines references={layout.references} xReferences={layout.xReferences} plot={layout.plot} />
                            <LineChartMarkers series={layout.series} focusSeries={focusSeries} />
                            <LineChartLabels labels={layout.labels} endLabels={layout.endLabels} focusSeries={focusSeries} />
                            {tooltipMode !== 'none' || crosshair !== 'none' ? (
                                <LineChartActive
                                    plot={layout.plot}
                                    crosshair={crosshair}
                                    x={target ? target.anchor.x : null}
                                    y={target ? (nearestMode ? (target.points[0]?.y ?? null) : target.anchor.y) : null}
                                    points={tooltipMode === 'none' ? [] : (target?.points ?? [])}
                                />
                            ) : null}
                            {selectionRect && (
                                <rect
                                    className="eui-line-chart-selection"
                                    x={selectionRect.x}
                                    y={layout.plot.top}
                                    width={selectionRect.w}
                                    height={layout.plot.bottom - layout.plot.top}
                                />
                            )}
                            <rect
                                className={cn('eui-line-chart-hit', { 'eui-line-chart-hit-zoom': zoomable })}
                                x={layout.plot.left}
                                y={layout.plot.top}
                                width={plotWidth}
                                height={Math.max(0, layout.plot.bottom - layout.plot.top)}
                                onPointerMove={(event) => {
                                    const point = localPoint(event);
                                    if (selection && selection.pointerId === event.pointerId) {
                                        setSelection({ ...selection, end: point.x });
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
                                        setSelection({ start: point.x, end: point.x, pointerId: event.pointerId });
                                    }
                                    setActive(pick(point.x, point.y));
                                }}
                                onPointerUp={(event) => {
                                    if (!selection || selection.pointerId !== event.pointerId) return;
                                    const end = localPoint(event).x;
                                    setSelection(null);
                                    if (Math.abs(end - selection.start) >= dragThreshold) {
                                        suppressClickRef.current = true;
                                        applyRange(pixelToX(selection.start), pixelToX(end));
                                    }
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
                    {layout && xAxisLabelItems.length > 0 && (
                        <ChartAxisLabels
                            className="eui-line-chart-axis-labels"
                            style={axisLabelStyle}
                            items={xAxisLabelItems}
                            imageSize={xAxisImageSize}
                            showImageText={showXImageLabel}
                            render={renderAxisLabel}
                            onItemHover={xType === 'category' ? hoverAxisLabel : undefined}
                            onItemLeave={xType === 'category' ? clearActive : undefined}
                            onItemClick={xType === 'category' && (onIndexClick || onPointClick) ? clickAxisLabel : undefined}
                        />
                    )}
                    {zoomed && layout && (
                        <button type="button" className="eui-line-chart-reset" onClick={() => updateRange(null)}>
                            Reset zoom
                        </button>
                    )}
                </div>
                {showNavigator && layout && (
                    <LineChartNavigator
                        prepared={prepared}
                        plotted={plotted}
                        colors={navigatorColors}
                        width={layout.width}
                        left={layout.plot.left}
                        right={layout.plot.right}
                        height={Math.max(44, navigatorHeight)}
                        fullFrom={navigatorFull.from}
                        fullTo={navigatorFull.to}
                        windowFrom={navigatorWindow.from}
                        windowTo={navigatorWindow.to}
                        minSpan={xType === 'category' ? 2 : minSpan}
                        step={xType === 'category' ? 1 : (navigatorFull.to - navigatorFull.from) / 100}
                        formatValue={rangeValueText}
                        onChange={onNavigatorChange}
                    />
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
                    'eui-line-chart',
                    `eui-line-chart-legend-${legendPosition}`,
                    legendAlign && `eui-line-chart-legend-align-${legendAlign}`,
                    {
                        'eui-line-chart-animate': animate,
                        'eui-line-chart-fill': fillHeight,
                        'eui-line-chart-morph': animate && morph,
                        'eui-line-chart-clickable': clickable,
                        'eui-line-chart-zoomable': zoomable,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-line-chart-body">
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
                        {`${indexHint}${nearestMode ? nearestHint : ''}${clickable ? clickHint : ''}${zoomable ? zoomHint : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && (
                    <LineChartDataTable
                        caption={summary}
                        prepared={prepared}
                        series={visiblePrepared}
                        data={data}
                        limit={accessibleTableLimit}
                        xHeader={xAxisLabel ?? (xType === 'time' ? 'Time' : 'Category')}
                        formatTitle={titleFor}
                        formatValue={format}
                        missingText={missingText}
                    />
                )}
                <LineChartTooltip svg={svgElement} anchor={tooltipContent && target ? target.anchor : null} pointerRef={pointerRef} repositionRef={repositionRef} id={tooltipId}>
                    {tooltipContent}
                </LineChartTooltip>
            </div>
        );
    },
);

LineChart.displayName = 'LineChart';

export { LineChart };
