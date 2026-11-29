import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './polar-area-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import { cssColor, paletteColor } from './polar-area-chart-colors';
import { buildModel, buildNodes, prepareCategories, scaleRatio, type WedgeNode } from './polar-area-chart-data';
import { createNumberFormatter, createPercentFormatter, createTickFormatter, radialDomain } from './polar-area-chart-format';
import { polar, toRadians } from './polar-area-chart-geometry';
import { buildPolarAreaLayout, type PolarAreaLayout, type ReferenceInput, type RingInput, type ValueLabelInput } from './polar-area-chart-layout';
import type { PolarAreaChartProps, PolarAreaChartReferenceRing, PolarAreaChartWedgeInfo } from './polar-area-chart-types';
import { PolarAreaChartDataTable } from './PolarAreaChartDataTable';
import { PolarAreaChartGrid, PolarAreaChartOverlay } from './PolarAreaChartGrid';
import { PolarAreaChartLegend, type PolarAreaChartLegendItem } from './PolarAreaChartLegend';
import { PolarAreaChartSkeleton } from './PolarAreaChartSkeleton';
import { PolarAreaChartTooltip, type TooltipPointer } from './PolarAreaChartTooltip';
import { PolarAreaChartTooltipContent } from './PolarAreaChartTooltipContent';
import { PolarAreaChartWedges } from './PolarAreaChartWedges';
import { usePolarAreaChartWidth } from './use-polar-area-chart-width';
import { usePolarAreaTween } from './use-polar-area-tween';

const noKeys: string[] = [];
const noReferenceRings: PolarAreaChartReferenceRing[] = [];
const missingText = 'No data';
const categoryHint = 'Use the left and right arrow keys to move between categories and Home and End to go to the first or last category.';
const stackHint = ' Use the up and down arrow keys to move between series in the current category.';
const clickHint = ' Press Enter to select.';
const defaultDuration = 700;
const hitSlack = 6;
const sidePlotRatio = 1.6;

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

const topNode = (stack: WedgeNode[]): WedgeNode | undefined => {
    for (let i = stack.length - 1; i >= 0; i--) if (!stack[i].missing && stack[i].t1 > stack[i].t0) return stack[i];
    return stack[stack.length - 1];
};

const PolarAreaChart = forwardRef<HTMLDivElement, PolarAreaChartProps>(
    (
        {
            data,
            series,
            height,
            startAngle = 0,
            endAngle,
            innerRadius = 0,
            padAngle = 0,
            cornerRadius = 0,
            scale = 'linear',
            max,
            tickCount = 4,
            sort = 'none',
            fillOpacity = 0.75,
            showGrid = true,
            gridStyle = 'solid',
            showSpokes = false,
            showTickLabels = true,
            tickFontSize = 10,
            gridColor,
            axisColor,
            valueLabelColor,
            showCategoryLabels = false,
            categoryLabelFontSize = 11,
            categoryLabelMaxWidth = 110,
            valueLabels = false,
            labelContent = 'value',
            valueLabelFontSize = 11,
            referenceRings = noReferenceRings,
            showLegend = true,
            legendPosition = 'bottom',
            legendValue = 'none',
            legendToggleable = true,
            hiddenKeys,
            defaultHiddenKeys = noKeys,
            onHiddenKeysChange,
            highlightOnLegendHover = true,
            dimOnHover = true,
            showTooltip = true,
            tooltipFollowPointer = false,
            locale = 'en-US',
            formatValue,
            formatPercent,
            formatTick,
            formatLabel,
            renderTooltip,
            onWedgeClick,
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
        const [innerHidden, setInnerHidden] = useState<string[]>(defaultHiddenKeys);
        const [activeKey, setActiveKey] = useState<string | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const width = usePolarAreaChartWidth(plotElement, initialWidth);
        const uid = useStableId();
        const baseId = `eui-polar-area-chart-${uid}`;
        const tooltipId = `${baseId}-tip`;
        const hintId = `${baseId}-hint`;
        const hidden = hiddenKeys ?? innerHidden;
        const stacked = Boolean(series && series.length);
        const duration = Math.max(0, animationDuration ?? defaultDuration);
        const span = endAngle === undefined ? 360 : clamp(endAngle - startAngle, 1, 360);
        const inner = clamp(innerRadius, 0, 0.9);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const categories = useMemo(() => prepareCategories(data, series), [data, series]);
        const model = useMemo(() => buildModel(categories, hidden, stacked, sort, span), [categories, hidden, stacked, sort, span]);
        const domain = useMemo(() => radialDomain(0, model.maxTotal, clamp(tickCount, 1, 20), 0, max), [model.maxTotal, tickCount, max]);
        const ratio = useCallback((value: number) => scaleRatio(domain, scale, value), [domain, scale]);
        const nodes = useMemo(() => buildNodes(model.visible, hidden, stacked, startAngle, model.step, model.total, ratio), [model, hidden, stacked, startAngle, ratio]);
        const tween = usePolarAreaTween(nodes, animate, duration);

        const hasData = useMemo(() => nodes.some((node) => !node.missing && node.info.value > 0), [nodes]);
        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const percentFormat = useMemo(() => createPercentFormatter(locale), [locale]);
        const tickFormatter = useMemo(() => createTickFormatter(locale), [locale]);
        const format = useCallback((value: number, info?: PolarAreaChartWedgeInfo) => (formatValue ? formatValue(value, info) : numberFormat(value)), [formatValue, numberFormat]);
        const formatShare = useCallback((share: number, info?: PolarAreaChartWedgeInfo) => (formatPercent ? formatPercent(share, info) : percentFormat(share)), [formatPercent, percentFormat]);
        const tickFormat = formatTick ?? tickFormatter;

        const stacks = useMemo(() => {
            const groups: WedgeNode[][] = model.visible.map(() => []);
            nodes.forEach((node) => groups[node.position].push(node));
            return groups;
        }, [nodes, model.visible]);

        const labelText = useCallback(
            (node: WedgeNode, total: number) => {
                if (formatLabel) return formatLabel(node.info);
                const share = model.total > 0 ? total / model.total : 0;
                const value = stacked ? format(total) : format(node.info.value, node.info);
                switch (labelContent) {
                    case 'percent':
                        return formatShare(share, node.info);
                    case 'label':
                        return node.info.datum.label;
                    case 'label-value':
                        return `${node.info.datum.label}: ${value}`;
                    default:
                        return value;
                }
            },
            [formatLabel, model.total, stacked, format, formatShare, labelContent],
        );

        const valueLabelInputs = useMemo<ValueLabelInput[]>(() => {
            if (!valueLabels) return [];
            return stacks.flatMap((stack, position) => {
                const top = topNode(stack);
                const total = stack.reduce((sum, node) => sum + node.info.value, 0);
                if (!top || top.missing || total <= 0) return [];
                return [{ key: `value-${top.categoryKey}`, position, ratio: top.t1, text: labelText(top, total) }];
            });
        }, [valueLabels, stacks, labelText]);

        const ringInputs = useMemo<RingInput[]>(() => domain.ticks.map((tick, i) => ({ id: `ring-${i}`, ratio: ratio(tick), text: showTickLabels ? tickFormat(tick) : null })), [domain, ratio, showTickLabels, tickFormat]);

        const referenceInputs = useMemo<ReferenceInput[]>(
            () =>
                referenceRings
                    .filter((ref) => Number.isFinite(ref.value) && ref.value >= domain.min && ref.value <= domain.max)
                    .map((ref, i) => ({ id: `reference-${i}`, ratio: ratio(ref.value), label: ref.label ?? null, color: ref.color ?? 'danger', lineStyle: ref.lineStyle ?? 'dashed' })),
            [referenceRings, domain, ratio],
        );

        const categoryLabels = useMemo(() => model.visible.map((category) => category.datum.label), [model.visible]);
        const chartHeight = Math.max(120, height ?? 320);
        const ready = hasData && !loading && width > 0;

        const layout = useMemo<PolarAreaLayout | null>(
            () =>
                ready
                    ? buildPolarAreaLayout({
                          width,
                          height: chartHeight,
                          startAngle,
                          span,
                          step: model.step,
                          innerRadius: inner,
                          categoryLabels,
                          showCategoryLabels,
                          categoryFontSize: categoryLabelFontSize,
                          categoryMaxWidth: categoryLabelMaxWidth,
                          valueLabels: valueLabelInputs,
                          valueFontSize: valueLabelFontSize,
                          rings: ringInputs,
                          tickFontSize,
                          references: referenceInputs,
                      })
                    : null,
            [
                ready,
                width,
                chartHeight,
                startAngle,
                span,
                model.step,
                inner,
                categoryLabels,
                showCategoryLabels,
                categoryLabelFontSize,
                categoryLabelMaxWidth,
                valueLabelInputs,
                valueLabelFontSize,
                ringInputs,
                tickFontSize,
                referenceInputs,
            ],
        );

        const active = useMemo(() => (activeKey ? (nodes.find((node) => node.key === activeKey) ?? null) : null), [activeKey, nodes]);
        const activeStack = active ? stacks[active.position] : null;

        useEffect(() => {
            if (activeKey && !active) setActiveKey(null);
        }, [activeKey, active]);

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const hoverInfoRef = useRef<PolarAreaChartWedgeInfo | null>(null);
        hoverInfoRef.current = active?.info ?? null;
        const hoverKey = layout && active ? active.key : '';
        const lastHoverKey = useRef('');
        useEffect(() => {
            if (lastHoverKey.current === hoverKey) return;
            lastHoverKey.current = hoverKey;
            onHoverRef.current?.(hoverKey ? hoverInfoRef.current : null);
        }, [hoverKey]);

        const hasActive = activeKey !== null;
        useEffect(() => {
            if (!hasActive) return;
            const onPointerDown = (event: PointerEvent) => {
                if (rootRef.current && !rootRef.current.contains(event.target as Node)) setActiveKey(null);
            };
            document.addEventListener('pointerdown', onPointerDown);
            return () => document.removeEventListener('pointerdown', onPointerDown);
        }, [hasActive]);

        const pick = useCallback(
            (x: number, y: number): WedgeNode | null => {
                if (!layout || !stacks.length) return null;
                const dx = x - layout.cx;
                const dy = y - layout.cy;
                const distance = Math.hypot(dx, dy);
                if (distance > layout.radius + hitSlack || distance < layout.inner - hitSlack) return null;
                const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
                const relative = (((angle - startAngle) % 360) + 360) % 360;
                if (relative > span) return null;
                const position = Math.min(stacks.length - 1, Math.floor(relative / model.step));
                const stack = stacks[position];
                const top = topNode(stack);
                if (!top) return null;
                const at = layout.radius - layout.inner > 0 ? (distance - layout.inner) / (layout.radius - layout.inner) : 0;
                const hit = stack.find((node) => !node.missing && node.t1 > node.t0 && at >= node.t0 && at <= node.t1);
                if (hit) return hit;
                const outer = layout.inner + (layout.radius - layout.inner) * top.t1;
                return distance <= outer + hitSlack ? top : null;
            },
            [layout, stacks, startAngle, span, model.step],
        );

        const select = useCallback(
            (node: WedgeNode | null) => {
                if (!node) return;
                setActiveKey(node.key);
                if (!node.missing) onWedgeClick?.(node.info);
            },
            [onWedgeClick],
        );

        const toggleKey = useCallback(
            (key: string) => {
                setActiveKey(null);
                setHighlighted(null);
                const next = hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
                if (hiddenKeys === undefined) setInnerHidden(next);
                onHiddenKeysChange?.(next);
            },
            [hidden, hiddenKeys, onHiddenKeysChange],
        );

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!layout || event.target !== event.currentTarget || !stacks.length) return;
            pointerRef.current = null;
            const count = stacks.length;
            const movePosition = (position: number) => {
                event.preventDefault();
                const stack = stacks[((position % count) + count) % count];
                const keep = active ? stack.find((node) => node.seriesKey === active.seriesKey && !node.missing) : undefined;
                const target = keep ?? topNode(stack);
                if (target) setActiveKey(target.key);
            };
            switch (event.key) {
                case 'Escape':
                    if (active) {
                        event.preventDefault();
                        setActiveKey(null);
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
                    movePosition(0);
                    return;
                case 'End':
                    movePosition(count - 1);
                    return;
                case 'ArrowRight':
                    movePosition(active ? active.position + 1 : 0);
                    return;
                case 'ArrowLeft':
                    movePosition(active ? active.position - 1 : count - 1);
                    return;
                case 'ArrowUp':
                case 'ArrowDown': {
                    if (!stacked || !active || !activeStack) return;
                    const candidates = activeStack.filter((node) => !node.missing && node.t1 > node.t0);
                    const index = candidates.findIndex((node) => node.key === active.key);
                    const nextIndex = index + (event.key === 'ArrowUp' ? 1 : -1);
                    if (index < 0 || nextIndex < 0 || nextIndex >= candidates.length) return;
                    event.preventDefault();
                    setActiveKey(candidates[nextIndex].key);
                    return;
                }
                default:
            }
        };

        const localPoint = (event: React.PointerEvent | React.MouseEvent) => {
            const rect = svgElement?.getBoundingClientRect();
            return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
        };

        const legendItems = useMemo<PolarAreaChartLegendItem[]>(() => {
            if (stacked && series) {
                return series.map((s, index) => ({ key: s.key, label: s.label, color: s.color ?? paletteColor(index), hidden: hidden.includes(s.key), valueText: '' }));
            }
            return categories.map((category) => {
                const isHidden = hidden.includes(category.key);
                const segment = category.segments[0];
                let valueText = '';
                if (!isHidden && !segment.missing && legendValue === 'value') valueText = format(segment.value);
                if (!isHidden && !segment.missing && legendValue === 'percent') valueText = model.total > 0 ? formatShare(segment.value / model.total) : '';
                return { key: category.key, label: category.datum.label, color: category.color, hidden: isHidden, valueText };
            });
        }, [stacked, series, categories, hidden, legendValue, format, formatShare, model.total]);

        const highlightKey = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : null;
        const hoverKeyFocus = dimOnHover && active && !active.missing ? active.key : null;
        const isFocused = useMemo(() => {
            if (highlightKey !== null) return (node: WedgeNode) => (stacked ? node.seriesKey === highlightKey : node.categoryKey === highlightKey);
            if (hoverKeyFocus !== null) return (node: WedgeNode) => node.key === hoverKeyFocus;
            return null;
        }, [highlightKey, hoverKeyFocus, stacked]);

        const anchor = useMemo(() => {
            if (!layout || !active) return null;
            const mid = toRadians((active.a0 + active.a1) / 2);
            const r = active.missing ? layout.inner + (layout.radius - layout.inner) * 0.5 : layout.inner + (layout.radius - layout.inner) * active.t1;
            return polar(layout.cx, layout.cy, r, mid);
        }, [layout, active]);

        const summary = ariaLabel ?? `Polar area chart with ${model.visible.length} ${model.visible.length === 1 ? 'category' : 'categories'}${stacked ? ` and ${series?.length ?? 0} series` : ''}`;
        const activeText = active
            ? `${active.info.datum.label}${active.info.series ? `, ${active.info.series.label}` : ''}: ${active.missing ? missingText : `${format(active.info.value, active.info)}${stacked ? '' : `, ${formatShare(active.info.share, active.info)}`}`}`
            : '';

        const tooltipContent =
            active && activeStack && showTooltip ? (
                renderTooltip ? (
                    renderTooltip(active.info)
                ) : (
                    <PolarAreaChartTooltipContent active={active} stack={activeStack} stacked={stacked} format={format} formatShare={formatShare} missingText={missingText} />
                )
            ) : null;

        const interactive = Boolean(layout);
        const clickable = Boolean(onWedgeClick);
        const legendVisible = showLegend && legendItems.length > 0;
        const legend = legendVisible ? (
            <PolarAreaChartLegend
                items={legendItems}
                toggleable={legendToggleable}
                label={stacked ? 'Series' : 'Categories'}
                onToggle={toggleKey}
                onHighlight={highlightOnLegendHover ? setHighlighted : null}
            />
        ) : null;
        const legendFirst = legendPosition === 'top' || legendPosition === 'left';
        const sideLegend = legendPosition === 'left' || legendPosition === 'right';
        const reveal = animate && duration > 0;
        const padDistance = layout ? 2 * layout.radius * Math.sin(toRadians(clamp(padAngle, 0, 20)) / 2) : 0;
        const rootStyle = {
            ...style,
            '--eui-polar-area-chart-duration': `${duration}ms`,
            '--eui-polar-area-chart-side-plot-max': `${Math.round(chartHeight * sidePlotRatio)}px`,
            '--eui-polar-area-chart-fill-opacity': clamp(fillOpacity, 0, 1),
            '--eui-polar-area-chart-category-font': `${categoryLabelFontSize}px`,
            '--eui-polar-area-chart-tick-font': `${tickFontSize}px`,
            '--eui-polar-area-chart-value-font': `${valueLabelFontSize}px`,
            ...(gridColor ? { '--eui-polar-area-chart-grid-color': cssColor(gridColor) } : {}),
            ...(axisColor ? { '--eui-polar-area-chart-axis-color': cssColor(axisColor) } : {}),
            ...(valueLabelColor ? { '--eui-polar-area-chart-value-color': cssColor(valueLabelColor) } : {}),
        } as React.CSSProperties;

        const plot = (
            <div
                ref={setPlotElement}
                className={cn('eui-polar-area-chart-plot', { 'eui-polar-area-chart-interactive': interactive })}
                style={{ height: `${chartHeight}px` }}
                role={interactive ? 'group' : 'img'}
                aria-roledescription={interactive ? 'polar area chart' : undefined}
                aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                aria-describedby={interactive ? (tooltipContent ? tooltipId : hintId) : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={handleKeyDown}
                onFocus={(event) => {
                    if (!interactive || event.target !== event.currentTarget || activeKey !== null) return;
                    const first = stacks.length ? topNode(stacks[0]) : undefined;
                    if (first) setActiveKey(first.key);
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) setActiveKey(null);
                }}
            >
                {loading && <PolarAreaChartSkeleton />}
                {!loading && !hasData && <div className="eui-polar-area-chart-empty">{emptyMessage}</div>}
                {layout && (
                    <svg
                        ref={setSvgElement}
                        className={cn('eui-polar-area-chart-svg', { 'eui-polar-area-chart-svg-pointer': clickable && active !== null })}
                        width={layout.width}
                        height={layout.height}
                        viewBox={`0 0 ${layout.width} ${layout.height}`}
                        aria-hidden="true"
                        focusable="false"
                        onPointerMove={(event) => {
                            pointerRef.current = tooltipFollowPointer && event.pointerType !== 'touch' ? { x: event.clientX, y: event.clientY } : null;
                            const point = localPoint(event);
                            setActiveKey(pick(point.x, point.y)?.key ?? null);
                            repositionRef.current?.();
                        }}
                        onPointerDown={(event) => {
                            const point = localPoint(event);
                            const next = pick(point.x, point.y);
                            if (next) setActiveKey(next.key);
                        }}
                        onPointerLeave={(event) => {
                            pointerRef.current = null;
                            if (event.pointerType === 'mouse') setActiveKey(null);
                        }}
                        onClick={(event) => {
                            const point = localPoint(event);
                            select(pick(point.x, point.y));
                        }}
                    >
                        <PolarAreaChartGrid layout={layout} showGrid={showGrid} gridStyle={gridStyle} showSpokes={showSpokes} />
                        <PolarAreaChartWedges
                            nodes={tween.nodes}
                            cx={layout.cx}
                            cy={layout.cy}
                            inner={layout.inner}
                            radius={layout.radius}
                            pad={padDistance}
                            corner={Math.max(0, cornerRadius)}
                            activeKey={active ? active.key : null}
                            isFocused={isFocused}
                        />
                        <PolarAreaChartOverlay layout={layout} activePosition={active ? active.position : null} showValues={!tween.tweening} />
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
                    'eui-polar-area-chart',
                    `eui-polar-area-chart-legend-${legendPosition}`,
                    {
                        'eui-polar-area-chart-animate': reveal,
                        'eui-polar-area-chart-clickable': clickable,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-polar-area-chart-body">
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
                        {`${categoryHint}${stacked ? stackHint : ''}${clickable ? clickHint : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && (
                    <PolarAreaChartDataTable caption={summary} nodes={nodes} series={stacked && series ? series.filter((s) => !hidden.includes(s.key)) : null} formatValue={format} formatShare={formatShare} missingText={missingText} />
                )}
                <PolarAreaChartTooltip svg={svgElement} anchor={tooltipContent ? anchor : null} pointerRef={pointerRef} repositionRef={repositionRef} id={tooltipId}>
                    {tooltipContent}
                </PolarAreaChartTooltip>
            </div>
        );
    },
);

PolarAreaChart.displayName = 'PolarAreaChart';

export { PolarAreaChart };
