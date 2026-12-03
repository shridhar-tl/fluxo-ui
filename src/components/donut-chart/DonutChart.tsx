import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './donut-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import { cssColor } from './donut-chart-colors';
import { buildRings, prepareDonutData, type SliceNode } from './donut-chart-data';
import { createNumberFormatter, createPercentFormatter } from './donut-chart-format';
import { offsetFor, polar, toRadians, type Point } from './donut-chart-geometry';
import { hitTest } from './donut-chart-hit';
import { buildDonutLayout, type DonutLayout, type LabelText } from './donut-chart-layout';
import type { DonutChartProps, DonutChartSliceInfo } from './donut-chart-types';
import { DonutChartCenter } from './DonutChartCenter';
import { DonutChartDataTable } from './DonutChartDataTable';
import { DonutChartDefs } from './DonutChartDefs';
import { DonutChartLabels } from './DonutChartLabels';
import { DonutChartLegend, type DonutChartLegendItem } from './DonutChartLegend';
import { DonutChartSkeleton } from './DonutChartSkeleton';
import { DonutChartSlices } from './DonutChartSlices';
import { DonutChartTooltip, type TooltipPointer } from './DonutChartTooltip';
import { DonutChartTooltipContent } from './DonutChartTooltipContent';
import { useDonutChartWidth } from './use-donut-chart-width';
import { useDonutTween } from './use-donut-tween';

const noKeys: string[] = [];
const noOffsets = new Map<string, Point>();
const missingText = 'No data';
const baseHint = 'Use the left and right arrow keys to move between slices and Home and End to go to the first or last slice.';
const ringHint = ' Use the up arrow key to move to the outer ring and the down arrow key to move back to the inner ring.';
const selectHint = ' Press Enter or Space to select.';
const defaultDuration = 700;
const hitReach = 4;
const sidePlotRatio = 1.5;

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

const resolveSpan = (startAngle: number, endAngle: number): number => (endAngle > startAngle ? Math.min(360, endAngle - startAngle) : 360);

const DonutChart = forwardRef<HTMLDivElement, DonutChartProps>(
    (
        {
            data,
            height,
            innerRadius = 0.6,
            startAngle = 0,
            endAngle = 360,
            padAngle = 1,
            cornerRadius = 0,
            childRingWidth = 0.22,
            ringGap = 2,
            sort = 'none',
            groupThreshold = 0,
            otherLabel = 'Other',
            otherColor,
            fill = 'solid',
            labelPosition = 'auto',
            labelContent = 'percent',
            minLabelAngle = 10,
            labelFontSize = 11,
            labelColor,
            centerContent = 'active',
            centerLabel,
            centerValue,
            renderCenter,
            showLegend = true,
            legendPosition = 'right',
            legendValue = 'percent',
            legendToggleable = true,
            hiddenSlices,
            defaultHiddenSlices = noKeys,
            onHiddenSlicesChange,
            highlightOnLegendHover = true,
            dimOnHover = true,
            hoverOffset = 6,
            selectionMode = 'none',
            selectedKeys,
            defaultSelectedKeys = noKeys,
            onSelectionChange,
            explodeOffset = 10,
            showTooltip = true,
            tooltipFollowPointer = false,
            locale = 'en-US',
            formatValue,
            formatPercent,
            formatLabel,
            renderTooltip,
            onSliceClick,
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
        const [innerHidden, setInnerHidden] = useState<string[]>(defaultHiddenSlices);
        const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelectedKeys);
        const [activeKey, setActiveKey] = useState<string | null>(null);
        const [highlighted, setHighlighted] = useState<string | null>(null);
        const pointerRef = useRef<TooltipPointer | null>(null);
        const repositionRef = useRef<(() => void) | null>(null);
        const width = useDonutChartWidth(plotElement, initialWidth);
        const uid = useStableId();
        const defsId = `eui-donut-chart-${uid}`;
        const tooltipId = `${defsId}-tip`;
        const hintId = `${defsId}-hint`;
        const hidden = hiddenSlices ?? innerHidden;
        const selected = selectedKeys ?? innerSelected;
        const selectable = selectionMode !== 'none';
        const span = resolveSpan(startAngle, endAngle);
        const duration = Math.max(0, animationDuration ?? defaultDuration);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const prepared = useMemo(() => prepareDonutData(data, sort, clamp(groupThreshold, 0, 1), otherLabel, otherColor), [data, sort, groupThreshold, otherLabel, otherColor]);
        const target = useMemo(() => buildRings(prepared, hidden, startAngle, span), [prepared, hidden, startAngle, span]);
        const tween = useDonutTween(target.rings, animate, duration);

        const numberFormat = useMemo(() => createNumberFormatter(locale), [locale]);
        const percentFormat = useMemo(() => createPercentFormatter(locale), [locale]);
        const format = useCallback((value: number, info?: DonutChartSliceInfo) => (formatValue ? formatValue(value, info) : numberFormat(value)), [formatValue, numberFormat]);
        const formatShare = useCallback(
            (share: number, info?: DonutChartSliceInfo) => (formatPercent ? formatPercent(share, info) : percentFormat(share)),
            [formatPercent, percentFormat],
        );

        const labelText = useCallback(
            (node: SliceNode): LabelText => {
                const { info } = node;
                if (formatLabel) {
                    const text = formatLabel(info);
                    return { full: text, short: text };
                }
                const value = format(info.value, info);
                const pct = formatShare(info.share, info);
                const name = info.datum.label;
                switch (labelContent) {
                    case 'value':
                        return { full: value, short: value };
                    case 'label':
                        return { full: name, short: name };
                    case 'label-value':
                        return { full: `${name} ${value}`, short: value };
                    case 'label-percent':
                        return { full: `${name} ${pct}`, short: pct };
                    default:
                        return { full: pct, short: pct };
                }
            },
            [formatLabel, format, formatShare, labelContent],
        );

        const nodes = useMemo(() => {
            const map = new Map<string, SliceNode>();
            target.rings.forEach((ring) => ring.forEach((node) => map.set(node.key, node)));
            return map;
        }, [target]);

        const hasData = target.total > 0;
        const chartHeight = Math.max(120, height ?? 280);
        const ready = hasData && !loading && width > 0;
        const reach = Math.max(0, hoverOffset, selectable ? explodeOffset : 0);

        const layout = useMemo<DonutLayout | null>(
            () =>
                ready
                    ? buildDonutLayout({
                          width,
                          height: chartHeight,
                          rings: target.rings,
                          startAngle,
                          span,
                          innerRadius,
                          childRingWidth,
                          ringGap,
                          offset: reach,
                          labelPosition,
                          minLabelAngle,
                          fontSize: labelFontSize,
                          labelText,
                      })
                    : null,
            [ready, width, chartHeight, target, startAngle, span, innerRadius, childRingWidth, ringGap, reach, labelPosition, minLabelAngle, labelFontSize, labelText],
        );

        const active = activeKey !== null ? (nodes.get(activeKey) ?? null) : null;

        useEffect(() => {
            if (activeKey !== null && !nodes.has(activeKey)) setActiveKey(null);
        }, [activeKey, nodes]);

        const onHoverRef = useRef(onHover);
        onHoverRef.current = onHover;
        const activeInfoRef = useRef<DonutChartSliceInfo | null>(null);
        activeInfoRef.current = active?.info ?? null;
        const lastHoverKey = useRef<string | null>(null);
        const hoverKey = active?.key ?? null;
        useEffect(() => {
            if (lastHoverKey.current === hoverKey) return;
            lastHoverKey.current = hoverKey;
            onHoverRef.current?.(activeInfoRef.current);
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

        const selectedSet = useMemo(() => new Set(selected), [selected]);

        const offsets = useMemo(() => {
            if (!reach) return noOffsets;
            const map = new Map<string, Point>();
            const own = (node: SliceNode): number => (selectable && selectedSet.has(node.key) ? explodeOffset : node.key === activeKey ? hoverOffset : 0);
            target.rings[0].forEach((node) => {
                const distance = own(node);
                if (distance > 0) map.set(node.key, offsetFor(node.a0, node.a1, distance));
            });
            target.rings[1].forEach((node) => {
                const parentOffset = node.parentKey ? map.get(node.parentKey) : undefined;
                if (parentOffset) {
                    map.set(node.key, parentOffset);
                    return;
                }
                const distance = own(node);
                if (distance > 0) map.set(node.key, offsetFor(node.a0, node.a1, distance));
            });
            return map;
        }, [reach, target, selectable, selectedSet, explodeOffset, activeKey, hoverOffset]);

        const focusKey = highlightOnLegendHover && highlighted !== null && !hidden.includes(highlighted) ? highlighted : dimOnHover ? activeKey : null;
        const related = useMemo(() => {
            if (focusKey === null) return null;
            const node = nodes.get(focusKey);
            if (!node) return null;
            const set = new Set<string>([focusKey]);
            if (node.parentKey) set.add(node.parentKey);
            target.rings[1].forEach((child) => {
                if (child.parentKey === focusKey) set.add(child.key);
            });
            return set;
        }, [focusKey, nodes, target]);

        const navigable = useMemo(() => target.rings.map((ring) => ring.filter((node) => node.a1 - node.a0 > 0)), [target]);

        const toggleSelection = useCallback(
            (key: string) => {
                if (!selectable) return;
                const has = selected.includes(key);
                const next = selectionMode === 'single' ? (has ? [] : [key]) : has ? selected.filter((k) => k !== key) : [...selected, key];
                if (selectedKeys === undefined) setInnerSelected(next);
                onSelectionChange?.(next);
            },
            [selectable, selected, selectionMode, selectedKeys, onSelectionChange],
        );

        const activate = useCallback(
            (node: SliceNode | null) => {
                if (!node) return;
                setActiveKey(node.key);
                toggleSelection(node.key);
                onSliceClick?.(node.info);
            },
            [toggleSelection, onSliceClick],
        );

        const toggleHidden = useCallback(
            (key: string) => {
                setActiveKey(null);
                setHighlighted(null);
                const next = hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
                if (hiddenSlices === undefined) setInnerHidden(next);
                onHiddenSlicesChange?.(next);
            },
            [hidden, hiddenSlices, onHiddenSlicesChange],
        );

        const hasChildren = navigable[1].length > 0;

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!layout || event.target !== event.currentTarget) return;
            pointerRef.current = null;
            const ringIndex = active?.ring ?? 0;
            const ring = navigable[ringIndex] ?? [];
            const position = active ? ring.findIndex((node) => node.key === active.key) : -1;
            const move = (next: SliceNode | undefined) => {
                event.preventDefault();
                if (next) setActiveKey(next.key);
            };
            const step = (direction: number) => {
                if (!ring.length) {
                    event.preventDefault();
                    return;
                }
                if (position < 0) move(direction > 0 ? ring[0] : ring[ring.length - 1]);
                else move(ring[(position + direction + ring.length) % ring.length]);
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
                        activate(active);
                    }
                    return;
                case 'Home':
                    move(ring[0]);
                    return;
                case 'End':
                    move(ring[ring.length - 1]);
                    return;
                case 'ArrowRight':
                    step(1);
                    return;
                case 'ArrowLeft':
                    step(-1);
                    return;
                case 'ArrowUp':
                    if (!hasChildren) step(-1);
                    else move(active && ringIndex === 0 ? navigable[1].find((node) => node.parentKey === active.key) : undefined);
                    return;
                case 'ArrowDown':
                    if (!hasChildren) step(1);
                    else move(active && ringIndex === 1 && active.parentKey ? nodes.get(active.parentKey) : undefined);
                    return;
                default:
            }
        };

        const localPoint = (event: React.PointerEvent | React.MouseEvent) => {
            const rect = svgElement?.getBoundingClientRect();
            return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
        };

        const pick = (event: React.PointerEvent | React.MouseEvent): SliceNode | null => {
            if (!layout) return null;
            const point = localPoint(event);
            return hitTest(point.x, point.y, layout.cx, layout.cy, layout.radii, navigable, reach + hitReach);
        };

        const legendItems = useMemo<DonutChartLegendItem[]>(
            () =>
                prepared.map((slice) => {
                    const isHidden = hidden.includes(slice.key);
                    const shown = legendValue !== 'none' && !isHidden && !slice.missing;
                    const info = nodes.get(slice.key)?.info;
                    const valueText = shown && (legendValue === 'value' || legendValue === 'value-percent') ? format(slice.value, info) : '';
                    const percentText = shown && (legendValue === 'percent' || legendValue === 'value-percent') && target.total > 0 ? formatShare(slice.value / target.total, info) : '';
                    return { key: slice.key, label: slice.datum.label, color: slice.color, hidden: isHidden, valueText, percentText };
                }),
            [prepared, hidden, legendValue, format, formatShare, nodes, target.total],
        );

        const anchor = useMemo(() => {
            if (!layout || !active) return null;
            const radius = layout.radii[active.ring]?.outer ?? 0;
            const offset = offsets.get(active.key);
            const point = polar(layout.cx, layout.cy, radius, toRadians((active.a0 + active.a1) / 2));
            return { x: point.x + (offset?.x ?? 0), y: point.y + (offset?.y ?? 0) };
        }, [layout, active, offsets]);

        const chartKind = innerRadius > 0 ? 'Donut' : 'Pie';
        const sliceCount = navigable[0].length;
        const summary = ariaLabel ?? `${chartKind} chart with ${sliceCount} ${sliceCount === 1 ? 'slice' : 'slices'}, total ${format(target.total)}`;
        const activeText = active
            ? `${active.info.parent ? `${active.info.parent.label}: ` : ''}${active.info.datum.label}, ${format(active.info.value, active.info)}, ${formatShare(active.info.share, active.info)}${
                  selectable && selectedSet.has(active.key) ? ', selected' : ''
              }`
            : '';

        const tooltipContent =
            showTooltip && active && layout ? (
                renderTooltip ? (
                    renderTooltip(active.info)
                ) : (
                    <DonutChartTooltipContent info={active.info} color={active.color} shade={active.shade} format={format} formatShare={formatShare} />
                )
            ) : null;

        let center: React.ReactNode = null;
        if (layout?.center && centerContent !== 'none') {
            const showActive = centerContent === 'active' && active !== null;
            center = (
                <DonutChartCenter
                    x={layout.center.x}
                    y={layout.center.y}
                    width={layout.center.width}
                    height={layout.center.height}
                    label={showActive ? active.info.datum.label : (centerLabel ?? 'Total')}
                    value={showActive ? format(active.info.value, active.info) : (centerValue ?? format(target.total))}
                    detail={showActive ? formatShare(active.info.share, active.info) : null}
                    custom={renderCenter ? renderCenter(centerContent === 'active' ? (active?.info ?? null) : null, target.total) : null}
                />
            );
        }

        const interactive = Boolean(layout);
        const clickable = Boolean(onSliceClick) || selectable;
        const legendVisible = showLegend && prepared.length > 0;
        const legend = legendVisible ? (
            <DonutChartLegend
                items={legendItems}
                toggleable={legendToggleable}
                label="Slices"
                onToggle={toggleHidden}
                onHighlight={highlightOnLegendHover ? setHighlighted : null}
            />
        ) : null;
        const legendFirst = legendPosition === 'top' || legendPosition === 'left';
        const sideLegend = legendPosition === 'left' || legendPosition === 'right';
        const rootStyle = {
            ...style,
            '--eui-donut-chart-duration': `${duration}ms`,
            '--eui-donut-chart-side-plot-max': `${Math.round(chartHeight * sidePlotRatio)}px`,
            '--eui-donut-chart-label-font': `${labelFontSize}px`,
            ...(labelColor ? { '--eui-donut-chart-label-color': cssColor(labelColor) } : {}),
        } as React.CSSProperties;
        const reveal = animate && duration > 0;
        const pad = layout ? 2 * (layout.radii[layout.radii.length - 1].outer * Math.sin(toRadians(clamp(padAngle, 0, 20)) / 2)) : 0;

        const plot = (
            <div
                ref={setPlotElement}
                className={cn('eui-donut-chart-plot', { 'eui-donut-chart-interactive': interactive })}
                style={{ height: `${chartHeight}px` }}
                role={interactive ? 'group' : 'img'}
                aria-roledescription={interactive ? `${chartKind.toLowerCase()} chart` : undefined}
                aria-label={interactive || (hasData && !loading) ? summary : `${summary}: ${loading ? 'Loading' : missingText}`}
                aria-describedby={interactive ? (tooltipContent ? tooltipId : hintId) : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={handleKeyDown}
                onFocus={(event) => {
                    if (interactive && event.target === event.currentTarget && active === null) setActiveKey(navigable[0][0]?.key ?? null);
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) setActiveKey(null);
                }}
            >
                {loading && <DonutChartSkeleton innerRadius={innerRadius} />}
                {!loading && !hasData && <div className="eui-donut-chart-empty">{emptyMessage}</div>}
                {layout && (
                    <svg
                        ref={setSvgElement}
                        className={cn('eui-donut-chart-svg', { 'eui-donut-chart-svg-pointer': clickable && active !== null })}
                        width={layout.width}
                        height={layout.height}
                        viewBox={`0 0 ${layout.width} ${layout.height}`}
                        aria-hidden="true"
                        focusable="false"
                        onPointerMove={(event) => {
                            pointerRef.current = tooltipFollowPointer && event.pointerType !== 'touch' ? { x: event.clientX, y: event.clientY } : null;
                            const node = pick(event);
                            setActiveKey(node?.key ?? null);
                            repositionRef.current?.();
                        }}
                        onPointerDown={(event) => {
                            const node = pick(event);
                            if (node) setActiveKey(node.key);
                        }}
                        onPointerLeave={(event) => {
                            pointerRef.current = null;
                            if (event.pointerType === 'mouse') setActiveKey(null);
                        }}
                        onClick={(event) => activate(pick(event))}
                    >
                        <DonutChartDefs
                            id={defsId}
                            width={layout.width}
                            height={layout.height}
                            cx={layout.cx}
                            cy={layout.cy}
                            inner={layout.radii[0].inner}
                            outer={layout.radii[0].outer}
                            reach={layout.radii[layout.radii.length - 1].outer + reach + 2}
                            startAngle={startAngle}
                            span={span}
                            nodes={tween.rings[0]}
                            gradient={fill === 'gradient'}
                            reveal={reveal}
                        />
                        <DonutChartSlices
                            rings={tween.rings}
                            radii={layout.radii}
                            cx={layout.cx}
                            cy={layout.cy}
                            pad={pad}
                            corner={Math.max(0, cornerRadius)}
                            defsId={defsId}
                            gradient={fill === 'gradient'}
                            reveal={reveal}
                            offsets={offsets}
                            activeKey={activeKey}
                            selected={selectedSet}
                            related={related}
                        />
                        {!tween.tweening && <DonutChartLabels labels={layout.labels} offsets={offsets} related={related} />}
                    </svg>
                )}
                {center}
            </div>
        );

        return (
            <div
                ref={setRefs}
                {...rest}
                style={rootStyle}
                aria-busy={loading || undefined}
                className={cn(
                    'eui-donut-chart',
                    `eui-donut-chart-legend-${legendPosition}`,
                    {
                        'eui-donut-chart-animate': reveal,
                        'eui-donut-chart-clickable': clickable,
                    },
                    className,
                )}
            >
                {sideLegend ? (
                    <div className="eui-donut-chart-body">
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
                        {`${baseHint}${hasChildren ? ringHint : ''}${clickable ? selectHint : ''}`}
                    </span>
                )}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {activeText}
                </span>
                {interactive && <DonutChartDataTable caption={summary} rings={target.rings} formatValue={format} formatShare={formatShare} missingText={missingText} />}
                <DonutChartTooltip svg={svgElement} anchor={tooltipContent ? anchor : null} pointerRef={pointerRef} repositionRef={repositionRef} id={tooltipId}>
                    {tooltipContent}
                </DonutChartTooltip>
            </div>
        );
    },
);

DonutChart.displayName = 'DonutChart';

export { DonutChart };
