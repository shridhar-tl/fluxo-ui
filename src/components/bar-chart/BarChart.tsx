import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './bar-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import type { ChartAxisLabelItem, ChartAxisLabelRenderer } from '../chart-axis-labels/chart-axis-labels-types';
import { axisImageStride, defaultAxisImageSize, fitAxisImageSize, resolveAxisImage } from '../chart-axis-labels/chart-axis-labels-utils';
import { ChartAxisLabels } from '../chart-axis-labels/ChartAxisLabels';
import { cssColor, seriesPalette } from './bar-chart-colors';
import { buildBarChartLayout, defaultAxisFontSize, defaultValueFontSize, isLineSeries, resolveChartHeight, usesSecondaryAxis, type BarChartLayout, type VisibleSeries } from './bar-chart-layout';
import { isNavigationKey, nextBarIndex, nextCategoryIndex, type BarNavigationKey } from './bar-chart-navigation';
import { translateStyle } from './bar-chart-paths';
import { createNumberFormatter, sanitizeValue } from './bar-chart-scale';
import type {
    BarChartBarInfo,
    BarChartCategoryInfo,
    BarChartCategoryReferenceBand,
    BarChartCategoryReferenceLine,
    BarChartColor,
    BarChartDatum,
    BarChartProps,
    BarChartReferenceBand,
    BarChartReferenceLine,
} from './bar-chart-types';
import { BarChartAxis } from './BarChartAxis';
import { BarChartBars } from './BarChartBars';
import { BarChartCategoryReferenceLines } from './BarChartCategoryReferences';
import { BarChartDataTable } from './BarChartDataTable';
import { BarChartDefs } from './BarChartDefs';
import { BarChartLegend, type BarChartLegendItem } from './BarChartLegend';
import { BarChartLines } from './BarChartLines';
import { BarChartReferenceBands, BarChartReferenceLines } from './BarChartReferenceLines';
import { BarChartSkeleton } from './BarChartSkeleton';
import { BarChartTooltip, type TooltipPointer } from './BarChartTooltip';
import { BarChartTooltipContent, type TooltipRow } from './BarChartTooltipContent';
import { BarChartHits, BarChartValues } from './BarChartValues';
import { useBarChartSize } from './use-bar-chart-size';

const noReferenceLines: BarChartReferenceLine[] = [];
const noReferenceBands: BarChartReferenceBand[] = [];
const noCategoryReferenceLines: BarChartCategoryReferenceLine[] = [];
const noCategoryReferenceBands: BarChartCategoryReferenceBand[] = [];
const customLabelTextRow = (font: number) => font + 8;
const customLabelMinWidth = 40;
const noHidden: string[] = [];
const missingText = 'No data';
const barKeyboardHint = 'Use the arrow keys to move between bars, Home and End to jump to the first or last bar.';
const categoryKeyboardHint = 'Use the arrow keys to move between categories, Home and End to jump to the first or last category.';
const clickHint = ' Press Enter to select.';

const reversedVerticalKeys: Partial<Record<BarNavigationKey, BarNavigationKey>> = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft', Home: 'End', End: 'Home' };
const reversedHorizontalKeys: Partial<Record<BarNavigationKey, BarNavigationKey>> = { ArrowUp: 'ArrowDown', ArrowDown: 'ArrowUp', Home: 'End', End: 'Home' };

interface ActiveTarget {
    categoryIndex: number;
    barIndex: number | null;
    info: BarChartCategoryInfo;
    rows: TooltipRow[];
    anchor: { x: number; y: number };
}

const resolveActive = (data: BarChartDatum[], layout: BarChartLayout | null, active: number | null, byCategory: boolean): ActiveTarget | null => {
    if (!layout || active === null) return null;
    const categoryIndex = byCategory ? active : layout.bars[active]?.datumIndex;
    const category = categoryIndex === undefined ? undefined : layout.categories[categoryIndex];
    const datum = categoryIndex === undefined ? undefined : data[categoryIndex];
    if (!category || !datum || categoryIndex === undefined) return null;
    const categoryBars = category.lastBar >= category.firstBar ? layout.bars.slice(category.firstBar, category.lastBar + 1) : [];
    const bar = byCategory ? null : layout.bars[active];
    if (!byCategory && !bar) return null;
    const rows = (bar ? [bar] : categoryBars).map(({ info, color }) => ({ info, color }));
    return {
        categoryIndex,
        barIndex: bar ? active : null,
        info: { datum, datumIndex: categoryIndex, bars: categoryBars.map(({ info }) => info), bar: bar?.info ?? null, total: category.total },
        rows,
        anchor: bar ? bar.anchor : category.anchor,
    };
};

const paletteColor = (index: number): BarChartColor => seriesPalette[index % seriesPalette.length];

const BarChart = forwardRef<HTMLDivElement, BarChartProps>(
    (
        {
            data,
            series,
            orientation = 'vertical',
            mode = 'grouped',
            height,
            barSize = 24,
            maxBarSize,
            minBarLength = 0,
            barGap = 0.3,
            groupGap = 0.15,
            stackGap = 0,
            barRadius = 4,
            barRadiusPosition = 'end',
            barBorderWidth = 0,
            barBorderColor,
            barFill = 'solid',
            showBarBackground = false,
            colorBy = 'series',
            negativeColor,
            reverseCategories = false,
            categoryLabelWidth = 120,
            categoryLabelRotation = 'auto',
            categoryLabelSize,
            categoryImageSize = defaultAxisImageSize,
            categoryImageShape = 'circle',
            showCategoryImageLabel = false,
            renderCategoryLabel,
            valueAxisLabel,
            categoryAxisLabel,
            secondaryAxisLabel,
            min,
            max,
            secondaryMin,
            secondaryMax,
            tickCount,
            integerTicks = false,
            showGrid = true,
            showCategoryGrid = false,
            gridStyle = 'solid',
            showValueAxis = true,
            showCategoryAxis = true,
            showAxisLine = true,
            axisFontSize = defaultAxisFontSize,
            valueLabelFontSize = defaultValueFontSize,
            gridColor,
            axisColor,
            valueLabelColor,
            showBaseline = true,
            showValues = false,
            valueLabelPosition = 'outside',
            stackLabels = 'total',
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
            categoryReferenceLines = noCategoryReferenceLines,
            categoryReferenceBands = noCategoryReferenceBands,
            tooltipMode = 'category',
            tooltipSort = 'none',
            tooltipShowTotal,
            tooltipFollowPointer = true,
            getBarColor,
            formatValue,
            formatLabel,
            formatTick,
            formatSecondaryTick,
            formatCategory,
            renderTooltip,
            onBarClick,
            onCategoryClick,
            onHover,
            loading = false,
            emptyMessage = 'No data to display',
            animate = true,
            animationDuration,
            initialWidth,
            locale = 'en-US',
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
        const [activeState, setActiveState] = useState<{ byCategory: boolean; index: number } | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const { width, height: plotHeight } = useBarChartSize(plotElement, initialWidth);
        const fillHeight = height === 'fill';
        const uid = useStableId();
        const defsId = `eui-bar-chart-${uid}`;
        const clipId = `${defsId}-clip`;
        const tooltipId = `${defsId}-tip`;
        const hintId = `${defsId}-hint`;
        const vertical = orientation === 'vertical';
        const byCategory = tooltipMode !== 'bar';
        const hidden = hiddenSeries ?? innerHidden;
        const active = activeState?.byCategory === byCategory ? activeState.index : null;
        const setActive = useCallback((index: number | null) => setActiveState(index === null ? null : { byCategory, index }), [byCategory]);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const visibleSeries = useMemo<VisibleSeries[]>(
            () => series.map((s, index) => ({ series: s, index })).filter(({ series: s }) => !hidden.includes(s.key)),
            [series, hidden],
        );

        const hasData = useMemo(
            () => visibleSeries.length > 0 && data.some((datum) => visibleSeries.some(({ series: s }) => sanitizeValue(datum.values[s.key]) !== null)),
            [data, visibleSeries],
        );

        const hasSecondary = useMemo(() => usesSecondaryAxis(visibleSeries.map(({ series: s }) => s)), [visibleSeries]);
        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const format = useCallback((value: number, info?: BarChartBarInfo) => (formatValue ? formatValue(value, info) : numberFormat(value)), [formatValue, numberFormat]);
        const tickFormat = useMemo(() => formatTick ?? (mode === 'percent' ? (value: number) => `${numberFormat(value)}%` : numberFormat), [formatTick, mode, numberFormat]);
        const secondaryTickFormat = formatSecondaryTick ?? numberFormat;
        const getColor = useCallback(
            (info: BarChartBarInfo, seriesIndex: number): BarChartColor => {
                if (isLineSeries(info.series)) return info.series.color ?? paletteColor(seriesIndex);
                const custom = getBarColor?.(info);
                if (custom) return custom;
                if (negativeColor && info.value < 0) return negativeColor;
                if (info.datum.color) return info.datum.color;
                if (colorBy === 'category') return paletteColor(info.datumIndex);
                return info.series.color ?? paletteColor(seriesIndex);
            },
            [getBarColor, negativeColor, colorBy],
        );

        const categoryImages = useMemo(() => data.map((datum) => resolveAxisImage(datum.image, datum.label, categoryImageShape)), [data, categoryImageShape]);
        const hasCategoryImages = categoryImages.some((image) => image !== null);
        const customCategoryLabels = showCategoryAxis && (hasCategoryImages || Boolean(renderCategoryLabel));
        const requestedImageSize = Math.max(12, categoryImageSize);
        const imageTextRow = hasCategoryImages && showCategoryImageLabel ? customLabelTextRow(axisFontSize) : 0;
        const customCategorySize = !customCategoryLabels
            ? null
            : (categoryLabelSize ??
              (vertical
                  ? hasCategoryImages
                      ? requestedImageSize + 10 + imageTextRow
                      : customLabelMinWidth
                  : hasCategoryImages && !showCategoryImageLabel
                    ? requestedImageSize + 14
                    : categoryLabelWidth));

        const chartHeight = resolveChartHeight({
            orientation,
            height: height === 'fill' ? plotHeight : height,
            rows: data.length,
            barSize,
            referenceLines,
            valueTitle: Boolean(valueAxisLabel),
            secondary: hasSecondary,
            secondaryTitle: Boolean(secondaryAxisLabel),
            showValueAxis,
            axisFontSize,
        });
        const ready = hasData && !loading && width > 0 && (!fillHeight || plotHeight > 0);

        const layout = useMemo(
            () =>
                ready
                    ? buildBarChartLayout({
                          data,
                          series: visibleSeries,
                          orientation,
                          mode,
                          width,
                          height: chartHeight,
                          barGap,
                          groupGap,
                          stackGap,
                          barRadius,
                          radiusBoth: barRadiusPosition === 'both',
                          maxBarSize,
                          minBarLength,
                          showBarBackground,
                          reverseCategories,
                          categoryLabelWidth,
                          categoryLabelRotation,
                          customCategorySize,
                          valueAxisLabel,
                          categoryAxisLabel,
                          secondaryAxisLabel,
                          min,
                          max,
                          secondaryMin,
                          secondaryMax,
                          tickCount,
                          integerTicks,
                          showValueAxis,
                          showCategoryAxis,
                          axisFontSize,
                          valueFontSize: valueLabelFontSize,
                          showValues,
                          valueLabelPosition,
                          stackLabels,
                          referenceLines,
                          referenceBands,
                          categoryReferenceLines,
                          categoryReferenceBands,
                          formatValue: format,
                          formatLabel,
                          formatTick: tickFormat,
                          formatSecondaryTick: secondaryTickFormat,
                          formatCategory,
                          getColor,
                      })
                    : null,
            [
                ready,
                width,
                data,
                visibleSeries,
                orientation,
                mode,
                chartHeight,
                barGap,
                groupGap,
                stackGap,
                barRadius,
                barRadiusPosition,
                maxBarSize,
                minBarLength,
                showBarBackground,
                reverseCategories,
                categoryLabelWidth,
                categoryLabelRotation,
                customCategorySize,
                valueAxisLabel,
                categoryAxisLabel,
                secondaryAxisLabel,
                min,
                max,
                secondaryMin,
                secondaryMax,
                tickCount,
                integerTicks,
                showValueAxis,
                showCategoryAxis,
                axisFontSize,
                valueLabelFontSize,
                showValues,
                valueLabelPosition,
                stackLabels,
                referenceLines,
                referenceBands,
                categoryReferenceLines,
                categoryReferenceBands,
                format,
                formatLabel,
                tickFormat,
                secondaryTickFormat,
                formatCategory,
                getColor,
            ],
        );

        const target = useMemo(() => resolveActive(data, layout, active, byCategory), [data, layout, active, byCategory]);
        const activeBar = target?.barIndex ?? null;
        const activeCategory = target && byCategory ? target.categoryIndex : null;
        const multiSeries = series.length > 1;

        const axisImageSize = useMemo(() => {
            const slot = layout?.categories[0]?.slot;
            if (!layout || !slot) return requestedImageSize;
            const along = layout.categoryBandSize;
            const across = vertical ? slot.height - imageTextRow : slot.width - (showCategoryImageLabel ? customLabelMinWidth : 0);
            return fitAxisImageSize(requestedImageSize, along, across);
        }, [layout, vertical, requestedImageSize, imageTextRow, showCategoryImageLabel]);

        const axisLabelItems = useMemo<ChartAxisLabelItem[]>(() => {
            if (!layout?.customCategoryLabels) return [];
            const stride = hasCategoryImages ? axisImageStride(axisImageSize, layout.categoryBandSize) : 1;
            const items: ChartAxisLabelItem[] = [];
            layout.categories.forEach((category, index) => {
                const slot = category.slot;
                const order = reverseCategories ? layout.categories.length - 1 - index : index;
                if (!slot || order % stride !== 0) return;
                items.push({
                    key: category.id,
                    index,
                    left: slot.x,
                    top: slot.y,
                    width: slot.width,
                    height: slot.height,
                    side: vertical ? 'bottom' : 'left',
                    text: category.full,
                    image: categoryImages[index] ?? null,
                    active: activeCategory === index,
                });
            });
            return items;
        }, [layout, hasCategoryImages, axisImageSize, reverseCategories, vertical, categoryImages, activeCategory]);

        const renderAxisLabel = useMemo<ChartAxisLabelRenderer | undefined>(
            () =>
                renderCategoryLabel
                    ? (item, renderDefault) =>
                          renderCategoryLabel({
                              datum: data[item.index],
                              index: item.index,
                              label: item.text,
                              image: item.image,
                              imageSize: axisImageSize,
                              width: item.width,
                              height: item.height,
                              orientation,
                              active: item.active,
                              renderDefault,
                          })
                    : undefined,
            [renderCategoryLabel, data, axisImageSize, orientation],
        );

        const axisLabelStyle = useMemo(
            () =>
                ({
                    '--eui-chart-axis-label-font': `${axisFontSize}px`,
                    ...(axisColor ? { '--eui-chart-axis-label-color': cssColor(axisColor) } : {}),
                }) as React.CSSProperties,
            [axisFontSize, axisColor],
        );

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const hoverKey = target ? `${target.categoryIndex}:${target.barIndex ?? ''}` : '';
        const hoverInfo = target?.info ?? null;
        const hoverInfoRef = useRef(hoverInfo);
        hoverInfoRef.current = hoverInfo;
        const lastHoverKey = useRef('');
        useEffect(() => {
            if (lastHoverKey.current === hoverKey) return;
            lastHoverKey.current = hoverKey;
            onHoverRef.current?.(hoverInfoRef.current);
        }, [hoverKey]);

        useEffect(() => {
            if (active === null) return;
            const onPointerDown = (event: PointerEvent) => {
                if (rootRef.current && !rootRef.current.contains(event.target as Node)) setActive(null);
            };
            document.addEventListener('pointerdown', onPointerDown);
            return () => document.removeEventListener('pointerdown', onPointerDown);
        }, [active, setActive]);

        const categoryInfo = useCallback(
            (index: number): BarChartCategoryInfo | null => resolveActive(data, layout, index, true)?.info ?? null,
            [data, layout],
        );

        const selectBar = useCallback(
            (index: number) => {
                const bar = layout?.bars[index];
                if (!bar) return;
                setActive(byCategory ? bar.datumIndex : index);
                if (onBarClick) {
                    onBarClick(bar.info);
                    return;
                }
                const info = categoryInfo(bar.datumIndex);
                if (info) onCategoryClick?.(info);
            },
            [layout, byCategory, onBarClick, onCategoryClick, categoryInfo, setActive],
        );

        const selectCategory = useCallback(
            (index: number) => {
                const info = categoryInfo(index);
                if (!info) return;
                setActive(index);
                if (onCategoryClick) onCategoryClick(info);
                else if (onBarClick && info.bars.length === 1) onBarClick(info.bars[0]);
            },
            [categoryInfo, onBarClick, onCategoryClick, setActive],
        );

        const hoverAxisLabel = useCallback((item: ChartAxisLabelItem) => setActive(item.index), [setActive]);
        const clearActive = useCallback(() => setActive(null), [setActive]);
        const clickAxisLabel = useCallback(
            (item: ChartAxisLabelItem) => {
                if (byCategory) {
                    selectCategory(item.index);
                    return;
                }
                const info = categoryInfo(item.index);
                if (!info) return;
                if (onCategoryClick) onCategoryClick(info);
                else if (onBarClick && info.bars.length === 1) onBarClick(info.bars[0]);
            },
            [byCategory, selectCategory, categoryInfo, onCategoryClick, onBarClick],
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
            if (!layout?.bars.length) return;
            pointerRef.current = null;
            if (event.key === 'Escape') {
                if (active === null) return;
                event.preventDefault();
                setActive(null);
                return;
            }
            if ((event.key === 'Enter' || event.key === ' ') && active !== null) {
                event.preventDefault();
                if (byCategory) selectCategory(active);
                else selectBar(active);
                return;
            }
            if (!isNavigationKey(event.key)) return;
            event.preventDefault();
            const key = reverseCategories ? ((vertical ? reversedVerticalKeys : reversedHorizontalKeys)[event.key] ?? event.key) : event.key;
            setActive(byCategory ? nextCategoryIndex(layout.categories.length, active, key, vertical) : nextBarIndex(layout.bars, active, key, vertical));
        };

        const legendItems = useMemo<BarChartLegendItem[]>(
            () =>
                series.map((s, index) => ({
                    key: s.key,
                    label: s.label,
                    color: s.color ?? paletteColor(index),
                    hidden: hidden.includes(s.key),
                    type: s.type ?? 'bar',
                })),
            [series, hidden],
        );

        const activeText = target
            ? `${target.info.datum.label}: ${target.rows
                  .map(({ info }) => `${multiSeries ? `${info.series.label} ` : ''}${format(info.value, info)}`)
                  .join(', ')}${target.barIndex !== null && layout?.bars[target.barIndex]?.clipped ? ', beyond the axis range' : ''}`
            : '';

        const summary = ariaLabel ?? `Bar chart with ${data.length} ${data.length === 1 ? 'category' : 'categories'} and ${visibleSeries.length} series`;

        const tooltipContent =
            target && tooltipMode !== 'none' ? (
                renderTooltip ? (
                    renderTooltip(target.info)
                ) : (
                    <BarChartTooltipContent
                        title={target.info.datum.label}
                        rows={target.rows}
                        total={target.info.total}
                        mode={mode}
                        sort={tooltipSort}
                        showTotal={tooltipShowTotal ?? mode !== 'grouped'}
                        format={format}
                    />
                )
            ) : null;

        const interactive = Boolean(layout);
        const legendVisible = (showLegend ?? multiSeries) && series.length > 0;
        const highlightSeries = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : null;
        const legend = legendVisible ? (
            <BarChartLegend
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
            animationDuration !== undefined ? ({ ...style, '--eui-bar-chart-duration': `${Math.max(0, animationDuration)}ms` } as React.CSSProperties) : style;
        const fontStyle = useMemo(
            () =>
                ({
                    '--eui-bar-chart-axis-font': `${axisFontSize}px`,
                    '--eui-bar-chart-value-font': `${valueLabelFontSize}px`,
                    ...(gridColor ? { '--eui-bar-chart-grid-color': cssColor(gridColor) } : {}),
                    ...(axisColor ? { '--eui-bar-chart-axis-color': cssColor(axisColor) } : {}),
                    ...(valueLabelColor ? { '--eui-bar-chart-value-color': cssColor(valueLabelColor) } : {}),
                }) as React.CSSProperties,
            [axisFontSize, valueLabelFontSize, gridColor, axisColor, valueLabelColor],
        );
        const hasPatterns = layout ? layout.bars.some((bar) => bar.pattern !== 'none') : false;

        const plot = (
            <div
                ref={setPlotElement}
                className={cn('eui-bar-chart-plot', { 'eui-bar-chart-interactive': interactive })}
                style={fillHeight ? undefined : { height: `${chartHeight}px` }}
                role={interactive ? 'group' : 'img'}
                aria-roledescription={interactive ? 'bar chart' : undefined}
                aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                aria-describedby={interactive ? (target && tooltipContent ? tooltipId : hintId) : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={handleKeyDown}
                onFocus={(event) => {
                    if (interactive && event.target === event.currentTarget && active === null && layout?.bars.length) setActive(0);
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) setActive(null);
                }}
            >
                {loading && <BarChartSkeleton orientation={orientation} />}
                {!loading && !hasData && <div className="eui-bar-chart-empty">{emptyMessage}</div>}
                {layout && (
                    <svg
                        ref={setSvgElement}
                        className="eui-bar-chart-svg"
                        style={fontStyle}
                        width={layout.width}
                        height={layout.height}
                        viewBox={`0 0 ${layout.width} ${layout.height}`}
                        aria-hidden="true"
                        focusable="false"
                        onPointerMove={(event) => {
                            if (!tooltipFollowPointer || event.pointerType === 'touch') {
                                pointerRef.current = null;
                                return;
                            }
                            pointerRef.current = { x: event.clientX, y: event.clientY };
                            repositionRef.current?.();
                        }}
                        onPointerDown={(event) => {
                            pointerRef.current = tooltipFollowPointer && event.pointerType !== 'touch' ? { x: event.clientX, y: event.clientY } : null;
                        }}
                        onPointerLeave={(event) => {
                            pointerRef.current = null;
                            if (event.pointerType === 'mouse') setActive(null);
                        }}
                    >
                        <BarChartDefs id={defsId} clipId={clipId} plot={layout.plot} gradient={barFill === 'gradient'} patterns={hasPatterns} />
                        <BarChartReferenceBands bands={layout.bands} plot={layout.plot} vertical={vertical} />
                        <BarChartReferenceBands bands={layout.categoryBands} plot={layout.plot} vertical={!vertical} />
                        <BarChartAxis
                            layout={layout}
                            vertical={vertical}
                            showGrid={showGrid}
                            showCategoryGrid={showCategoryGrid}
                            gridStyle={gridStyle}
                            showAxisLine={showAxisLine}
                        />
                        <BarChartBars
                            bars={layout.bars}
                            categories={layout.categories}
                            tracks={layout.tracks}
                            byCategory={byCategory}
                            activeBar={activeBar}
                            activeCategory={activeCategory}
                            highlightSeries={highlightSeries}
                            dimOnHover={dimOnHover}
                            vertical={vertical}
                            clipId={clipId}
                            defsId={defsId}
                            gradient={barFill === 'gradient'}
                            borderWidth={barBorderWidth}
                            borderColor={cssColor(barBorderColor)}
                            onHoverCategory={setActive}
                            onSelectBar={selectBar}
                            onSelectCategory={selectCategory}
                        />
                        {showBaseline &&
                            layout.baseline !== null &&
                            (vertical ? (
                                <line
                                    className="eui-bar-chart-baseline"
                                    x1={0}
                                    x2={layout.plot.right - layout.plot.left}
                                    y1={0}
                                    y2={0}
                                    style={translateStyle(layout.plot.left, layout.baseline)}
                                />
                            ) : (
                                <line
                                    className="eui-bar-chart-baseline"
                                    x1={0}
                                    x2={0}
                                    y1={0}
                                    y2={layout.plot.bottom - layout.plot.top}
                                    style={translateStyle(layout.baseline, layout.plot.top)}
                                />
                            ))}
                        <BarChartLines
                            lines={layout.lines}
                            bars={layout.bars}
                            byCategory={byCategory}
                            activeBar={activeBar}
                            activeCategory={activeCategory}
                            highlightSeries={highlightSeries}
                            dimOnHover={dimOnHover}
                            clipId={clipId}
                        />
                        <BarChartReferenceLines references={layout.references} plot={layout.plot} vertical={vertical} />
                        <BarChartCategoryReferenceLines references={layout.categoryReferences} plot={layout.plot} vertical={vertical} />
                        <BarChartValues labels={layout.labels} vertical={vertical} highlightSeries={highlightSeries} />
                        {!byCategory && <BarChartHits bars={layout.bars} onHoverBar={setActive} onSelectBar={selectBar} />}
                    </svg>
                )}
                {layout && axisLabelItems.length > 0 && (
                    <ChartAxisLabels
                        className="eui-bar-chart-axis-labels"
                        style={axisLabelStyle}
                        items={axisLabelItems}
                        imageSize={axisImageSize}
                        showImageText={showCategoryImageLabel}
                        render={renderAxisLabel}
                        onItemHover={byCategory ? hoverAxisLabel : undefined}
                        onItemLeave={byCategory ? clearActive : undefined}
                        onItemClick={onCategoryClick || onBarClick ? clickAxisLabel : undefined}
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
                    'eui-bar-chart',
                    `eui-bar-chart-${orientation}`,
                    `eui-bar-chart-legend-${legendPosition}`,
                    legendAlign && `eui-bar-chart-legend-align-${legendAlign}`,
                    {
                        'eui-bar-chart-animate': animate,
                        'eui-bar-chart-fill': fillHeight,
                        'eui-bar-chart-clickable': Boolean(onBarClick || onCategoryClick),
                        'eui-bar-chart-by-category': byCategory,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-bar-chart-body">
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
                        {`${byCategory ? categoryKeyboardHint : barKeyboardHint}${onBarClick || onCategoryClick ? clickHint : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && <BarChartDataTable caption={summary} data={data} series={visibleSeries} formatValue={format} missingText={missingText} />}
                <BarChartTooltip
                    svg={svgElement}
                    anchor={tooltipContent && target ? target.anchor : null}
                    pointerRef={pointerRef}
                    repositionRef={repositionRef}
                    id={tooltipId}
                >
                    {tooltipContent}
                </BarChartTooltip>
            </div>
        );
    },
);

BarChart.displayName = 'BarChart';

export { BarChart };
