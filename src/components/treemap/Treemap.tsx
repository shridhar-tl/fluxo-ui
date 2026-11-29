import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import { useReducedMotion } from '../../hooks/useReducedMotion';
import '../eui-base.scss';
import './treemap.scss';
import { useStableId } from '../../hooks/useStableId';
import { legendStops, paletteFor } from './treemap-colors';
import { computeCells, goldenRatio, placeholderRects } from './treemap-layout';
import { buildModels, createColorContext, resolveInfo } from './treemap-models';
import type { ModelOptions } from './treemap-models';
import { arrowDirection, findNeighbor } from './treemap-navigation';
import type { TreemapAppearance, TreemapNodeInfo, TreemapProps, TreemapSize } from './treemap-types';
import { ancestorsOf, defaultFormatValue, formatPercent, isAncestorOf, normalizeTree, publicId, resolveViewRoot, rootKey } from './treemap-utils';
import type { TreemapItem } from './treemap-utils';
import { TreemapBreadcrumb } from './TreemapBreadcrumb';
import type { TreemapTrailEntry } from './TreemapBreadcrumb';
import { TreemapCell } from './TreemapCell';
import type { TreemapCellModel } from './TreemapCell';
import { TreemapLegend } from './TreemapLegend';
import type { TreemapLegendScale, TreemapLegendSwatch } from './TreemapLegend';
import { TreemapTooltip } from './TreemapTooltip';
import type { TreemapTooltipAnchor, TreemapTooltipHandle } from './TreemapTooltip';
import { useTreemapSize } from './use-treemap-size';

const appearanceDefaults: Record<TreemapAppearance, { gap: number; radius: number; padding: number }> = {
    flat: { gap: 2, radius: 0, padding: 2 },
    bordered: { gap: 0, radius: 0, padding: 0 },
    rounded: { gap: 4, radius: 8, padding: 4 },
    gradient: { gap: 2, radius: 4, padding: 3 },
    outline: { gap: 3, radius: 6, padding: 3 },
    glass: { gap: 4, radius: 10, padding: 4 },
};

const headerHeights: Record<TreemapSize, number> = { sm: 20, md: 24, lg: 30 };
const emptyIds: string[] = [];

type CssVars = React.CSSProperties & Record<`--${string}`, string>;

type PendingFocus = { rootKey: string; fromKeys: string[] };

const toCss = (value: number | string): string => (typeof value === 'number' ? `${value}px` : value);

const cellElement = (container: HTMLElement | null, key: string): HTMLElement | null => {
    if (!container) return null;
    const nodes = container.querySelectorAll<HTMLElement>('[data-treemap-key]');
    for (const node of nodes) if (node.dataset.treemapKey === key) return node;
    return null;
};

const cellFromEvent = (event: React.SyntheticEvent, container: HTMLElement | null): HTMLElement | null => {
    const target = event.target as Element | null;
    const cell = target?.closest<HTMLElement>('[data-treemap-key]');
    return cell && container?.contains(cell) ? cell : null;
};

const keyFromEvent = (event: React.SyntheticEvent, container: HTMLElement | null): string | null =>
    cellFromEvent(event, container)?.dataset.treemapKey ?? null;

const chainKeys = <T,>(item: TreemapItem<T>): string[] => [item.key, ...ancestorsOf(item).map((ancestor) => ancestor.key).reverse()];

const TreemapInner = <T,>(
    {
        data,
        rootLabel = 'All',
        width = '100%',
        height = 400,
        layout = 'squarified',
        aspectRatio = goldenRatio,
        sort = 'desc',
        display = 'nested',
        maxDepth = Infinity,
        groupHeader = true,
        headerHeight,
        groupPadding,
        gap,
        radius,
        appearance = 'flat',
        size = 'md',
        colorMode = 'category',
        colorScheme = 'default',
        colors,
        colorScale = 'linear',
        colorDomain,
        colorMidpoint = 0,
        getColor,
        showLabels = true,
        showValues = true,
        showPercent = false,
        labelPosition = 'top-left',
        fitLabels = false,
        minLabelWidth = 44,
        minLabelHeight = 22,
        formatValue,
        formatColorValue,
        colorValueLabel = 'Change',
        valueLabel,
        renderLabel,
        renderCell,
        drillDown = true,
        rootId,
        defaultRootId = null,
        onDrillChange,
        showBreadcrumb = true,
        selectionMode = 'none',
        selectedIds,
        defaultSelectedIds = emptyIds,
        onSelectionChange,
        highlightOnHover = true,
        tooltip = true,
        renderTooltip,
        onNodeClick,
        onNodeHover,
        legend = false,
        legendPosition = 'bottom',
        othersThreshold = 0,
        othersLabel = 'Other',
        showRemainder = false,
        remainderLabel = 'Unassigned',
        animate = true,
        animationDuration = 450,
        loading = false,
        emptyMessage = 'No data to display',
        ariaLabel,
        className,
        style,
        ...rest
    }: TreemapProps<T>,
    ref: React.ForwardedRef<HTMLDivElement>,
) => {
    const uid = useStableId();
    const tooltipId = `eui-treemap-tip-${uid}`;
    const reducedMotion = useReducedMotion();
    const [plot, setPlot] = useState<HTMLDivElement | null>(null);
    const [internalRoot, setInternalRoot] = useState<string | null>(defaultRootId);
    const [internalSelected, setInternalSelected] = useState<string[]>(defaultSelectedIds);
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const [focusedKey, setFocusedKey] = useState<string | null>(null);
    const [tipKey, setTipKey] = useState<string | null>(null);
    const [tipSuppressed, setTipSuppressed] = useState(false);
    const [legendKey, setLegendKey] = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const anchorRef = useRef<TreemapTooltipAnchor | null>(null);
    const tooltipRef = useRef<TreemapTooltipHandle>(null);
    const pointerTypeRef = useRef<string>('mouse');
    const pendingFocusRef = useRef<PendingFocus | null>(null);
    const hoveredRef = useRef<string | null>(null);
    const plotSize = useTreemapSize(plot);

    const tree = useMemo(
        () => normalizeTree<T>(data, { rootLabel, sort, othersThreshold, othersLabel, showRemainder, remainderLabel }),
        [data, rootLabel, sort, othersThreshold, othersLabel, showRemainder, remainderLabel],
    );

    const requestedRoot = rootId !== undefined ? rootId : internalRoot;
    const viewRoot = resolveViewRoot(tree, requestedRoot);
    const total = tree.root.value;
    const defaults = appearanceDefaults[appearance];
    const effectiveGap = Math.max(0, gap ?? defaults.gap);
    const effectivePadding = Math.max(0, groupPadding ?? defaults.padding);
    const effectiveHeader = Math.max(12, headerHeight ?? headerHeights[size]);
    const effectiveRadius = Math.max(0, radius ?? defaults.radius);
    const depthLimit = Number.isFinite(maxDepth) ? Math.max(1, Math.floor(maxDepth)) : Infinity;

    const cells = useMemo(
        () =>
            computeCells(viewRoot, plotSize.width, plotSize.height, {
                layout,
                ratio: aspectRatio,
                display,
                maxDepth: depthLimit,
                gap: effectiveGap,
                groupPadding: effectivePadding,
                headerHeight: effectiveHeader,
                groupHeader,
            }),
        [viewRoot, plotSize.width, plotSize.height, layout, aspectRatio, display, depthLimit, effectiveGap, effectivePadding, effectiveHeader, groupHeader],
    );

    const modelOptions = useMemo<ModelOptions<T>>(
        () => ({
            uid,
            total,
            appearance,
            colorMode,
            colorScheme,
            colors,
            colorScale,
            colorDomain,
            colorMidpoint,
            getColor,
            showLabels,
            showValues,
            fitLabels,
            minLabelWidth,
            minLabelHeight,
            formatValue,
            formatColorValue,
            valueLabel,
            colorValueLabel,
            drillDown,
        }),
        [
            uid,
            total,
            appearance,
            colorMode,
            colorScheme,
            colors,
            colorScale,
            colorDomain,
            colorMidpoint,
            getColor,
            showLabels,
            showValues,
            fitLabels,
            minLabelWidth,
            minLabelHeight,
            formatValue,
            formatColorValue,
            valueLabel,
            colorValueLabel,
            drillDown,
        ],
    );

    const colorContext = useMemo(() => createColorContext(cells, modelOptions), [cells, modelOptions]);
    const models = useMemo(() => buildModels(cells, viewRoot, colorContext, modelOptions), [cells, viewRoot, colorContext, modelOptions]);
    const modelByKey = useMemo(() => new Map(models.map((model) => [model.key, model])), [models]);

    const selected = selectedIds ?? internalSelected;
    const selectedSet = useMemo(() => new Set(selected), [selected]);

    const infoFor = useCallback(
        (item: TreemapItem<T>): TreemapNodeInfo<T> => modelByKey.get(item.key)?.info ?? resolveInfo(item, viewRoot, colorContext, modelOptions),
        [modelByKey, viewRoot, colorContext, modelOptions],
    );

    const trail = useMemo<TreemapTrailEntry[]>(
        () => [...ancestorsOf(viewRoot), viewRoot].map((item) => ({ key: item.key, label: item.label })),
        [viewRoot],
    );

    const changeRoot = useCallback(
        (target: TreemapItem<T>, fromKeys: string[]) => {
            if (target.key === viewRoot.key) return;
            const next = publicId(target.key);
            if (rootId === undefined) setInternalRoot(next);
            pendingFocusRef.current = { rootKey: target.key, fromKeys };
            hoveredRef.current = null;
            setHoveredKey(null);
            setTipKey(null);
            setLegendKey(null);
            onDrillChange?.(next === null ? null : infoFor(target));
            const count = target.children.length;
            setAnnouncement(`${target.label}, ${count} ${count === 1 ? 'item' : 'items'}`);
        },
        [viewRoot, rootId, onDrillChange, infoFor],
    );

    const drillInto = useCallback((item: TreemapItem<T>) => changeRoot(item, []), [changeRoot]);

    const drillUp = useCallback(() => {
        if (!viewRoot.parent) return false;
        changeRoot(viewRoot.parent, chainKeys(viewRoot));
        return true;
    }, [viewRoot, changeRoot]);

    const navigateTrail = useCallback(
        (key: string) => {
            const target = key === rootKey ? tree.root : tree.byKey.get(key);
            if (target) changeRoot(target, chainKeys(viewRoot));
        },
        [tree, viewRoot, changeRoot],
    );

    useEffect(() => {
        const pending = pendingFocusRef.current;
        if (!pending || !plot) return;
        pendingFocusRef.current = null;
        if (pending.rootKey !== viewRoot.key || models.length === 0) return;
        const target = pending.fromKeys.map((key) => modelByKey.get(key)).find((model): model is TreemapCellModel<T> => model !== undefined);
        const key = (target ?? models[0]).key;
        setFocusedKey(key);
        cellElement(plot, key)?.focus({ preventScroll: true });
    }, [models, modelByKey, viewRoot.key, plot]);

    const toggleSelection = useCallback(
        (item: TreemapItem<T>) => {
            if (selectionMode === 'none' || item.disabled || item.kind === 'remainder') return;
            const has = selectedSet.has(item.key);
            const next = selectionMode === 'single' ? (has ? [] : [item.key]) : has ? selected.filter((id) => id !== item.key) : [...selected, item.key];
            if (selectedIds === undefined) setInternalSelected(next);
            const infos = next.map((id) => tree.byKey.get(id)).filter((entry): entry is TreemapItem<T> => Boolean(entry)).map(infoFor);
            onSelectionChange?.(next, infos);
            setAnnouncement(`${item.label} ${has ? 'deselected' : 'selected'}`);
        },
        [selectionMode, selectedSet, selected, selectedIds, tree, infoFor, onSelectionChange],
    );

    const activate = useCallback(
        (model: TreemapCellModel<T>, event: React.MouseEvent<HTMLDivElement> | React.KeyboardEvent<HTMLDivElement>) => {
            const { item } = model;
            if (item.disabled || item.kind === 'remainder') return;
            onNodeClick?.(model.info, event);
            if (event.defaultPrevented) return;
            if (model.drillable) drillInto(item);
            else toggleSelection(item);
        },
        [onNodeClick, drillInto, toggleSelection],
    );

    const updateHover = useCallback(
        (key: string | null) => {
            if (hoveredRef.current === key) return;
            hoveredRef.current = key;
            setHoveredKey(key);
            const model = key ? modelByKey.get(key) : undefined;
            onNodeHover?.(model ? model.info : null);
        },
        [modelByKey, onNodeHover],
    );

    const showTipAt = useCallback(
        (key: string | null, element: HTMLElement | null, offsetX: number | null, offsetY: number | null) => {
            if (!tooltip || !key || !element) {
                setTipKey(null);
                return;
            }
            anchorRef.current = { element, offsetX, offsetY };
            if (tipKey !== key) setTipSuppressed(false);
            setTipKey(key);
            tooltipRef.current?.reposition();
        },
        [tooltip, tipKey],
    );

    useEffect(() => {
        if (!tipKey) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || (plot && plot.contains(document.activeElement))) return;
            setTipSuppressed(true);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [tipKey, plot]);

    useEffect(() => {
        if (!tipKey || pointerTypeRef.current !== 'touch') return;
        const onPointerDown = (event: PointerEvent) => {
            if (plot && !plot.contains(event.target as Node)) {
                setTipKey(null);
                hoveredRef.current = null;
                setHoveredKey(null);
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [tipKey, plot]);

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        pointerTypeRef.current = event.pointerType;
        const element = cellFromEvent(event, plot);
        const key = element?.dataset.treemapKey ?? null;
        const model = key ? modelByKey.get(key) : undefined;
        const usable = model && model.item.kind !== 'remainder' ? key : null;
        updateHover(usable);
        if (!element || !usable) {
            setTipKey(null);
            return;
        }
        const rect = element.getBoundingClientRect();
        showTipAt(usable, element, event.clientX - rect.left, event.clientY - rect.top);
    };

    const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        updateHover(null);
        setTipKey(null);
    };

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        const key = keyFromEvent(event, plot);
        const model = key ? modelByKey.get(key) : undefined;
        if (!model || !key) return;
        if (pointerTypeRef.current === 'touch' && tooltip && tipKey !== key && model.item.kind !== 'remainder') {
            updateHover(key);
            showTipAt(key, cellFromEvent(event, plot), null, null);
            return;
        }
        activate(model, event);
    };

    const levelModels = (level: number) => (display === 'leaves' ? models : models.filter((model) => model.level === level));

    const moveFocus = (key: string) => {
        setFocusedKey(key);
        cellElement(plot, key)?.focus({ preventScroll: true });
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        pointerTypeRef.current = 'keyboard';
        const key = keyFromEvent(event, plot);
        const model = key ? modelByKey.get(key) : undefined;
        if (!model) return;
        const rtl = plot ? getComputedStyle(plot).direction === 'rtl' : false;
        const direction = arrowDirection(event.key, rtl);
        if (direction) {
            event.preventDefault();
            const next = findNeighbor(levelModels(model.level), model, direction);
            if (next) moveFocus(next.key);
            return;
        }
        if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            const peers = levelModels(model.level);
            const next = event.key === 'Home' ? peers[0] : peers[peers.length - 1];
            if (next) moveFocus(next.key);
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (event.key === ' ' && selectionMode !== 'none' && !model.drillable) {
                toggleSelection(model.item);
                return;
            }
            if (model.isGroup && !model.drillable) {
                const child = models.find((entry) => entry.item.parent === model.item);
                if (child) moveFocus(child.key);
                return;
            }
            activate(model, event);
            return;
        }
        if (event.key === 'Escape') {
            if (tipKey && !tipSuppressed) {
                event.preventDefault();
                event.stopPropagation();
                setTipSuppressed(true);
                return;
            }
            const parent = model.item.parent ? modelByKey.get(model.item.parent.key) : undefined;
            if (parent) {
                event.preventDefault();
                event.stopPropagation();
                moveFocus(parent.key);
                return;
            }
            if (drillDown && drillUp()) {
                event.preventDefault();
                event.stopPropagation();
            }
            return;
        }
        if (event.key === 'Backspace' && drillDown && drillUp()) event.preventDefault();
    };

    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
        const key = keyFromEvent(event, plot);
        if (!key) return;
        setFocusedKey(key);
        if (pointerTypeRef.current === 'keyboard') {
            const model = modelByKey.get(key);
            if (model && model.item.kind !== 'remainder') showTipAt(key, event.target as HTMLElement, null, null);
        }
    };

    const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
        if (plot && plot.contains(event.relatedTarget as Node)) return;
        if (!hoveredKey) setTipKey(null);
    };

    const hoveredItem = hoveredKey ? (modelByKey.get(hoveredKey)?.item ?? null) : null;

    const legendData = useMemo((): { swatches: TreemapLegendSwatch[]; scale: TreemapLegendScale | null } => {
        if (!legend) return { swatches: [], scale: null };
        if (colorMode === 'value' || colorMode === 'diverging') {
            const palette = paletteFor(colorMode, colorScheme, colors);
            const format = (value: number) => (formatColorValue ? formatColorValue(value, infoFor(viewRoot)) : defaultFormatValue(value));
            return {
                swatches: [],
                scale: {
                    gradient: legendStops(palette),
                    min: format(colorContext.domain[0]),
                    mid: colorMode === 'diverging' ? format(colorMidpoint) : null,
                    max: format(colorContext.domain[1]),
                    title: colorMode === 'diverging' ? colorValueLabel : valueLabel,
                },
            };
        }
        if (colorMode === 'depth') {
            const levels = [...new Set(models.map((model) => model.level))].sort((a, b) => a - b);
            const palette = paletteFor(colorMode, colorScheme, colors);
            return {
                swatches: levels.map((level) => ({ key: `level-${level}`, label: `Level ${level}`, color: palette[(level - 1) % palette.length] })),
                scale: null,
            };
        }
        if (colorMode === 'single') return { swatches: [], scale: null };
        return {
            swatches: viewRoot.children
                .filter((child) => child.kind !== 'remainder')
                .map((child) => ({ key: child.key, label: child.label, color: infoFor(child).color })),
            scale: null,
        };
    }, [legend, colorMode, colorScheme, colors, formatColorValue, infoFor, viewRoot, colorContext, colorMidpoint, colorValueLabel, valueLabel, models]);

    const activeLegendKey = legendKey && legendData.swatches.some((swatch) => swatch.key === legendKey) ? legendKey : null;

    const isHot = (model: TreemapCellModel<T>): boolean => {
        if (activeLegendKey) {
            if (colorMode === 'depth') return `level-${model.level}` === activeLegendKey;
            return model.key === activeLegendKey || ancestorsOf(model.item).some((ancestor) => ancestor.key === activeLegendKey);
        }
        if (!hoveredItem) return true;
        return model.item === hoveredItem || isAncestorOf(model.item, hoveredItem) || isAncestorOf(hoveredItem, model.item);
    };

    const highlighting = Boolean(activeLegendKey) || (highlightOnHover && hoveredItem !== null);
    const actionable = selectionMode !== 'none' || Boolean(onNodeClick);

    const tipModel = tipKey && !tipSuppressed ? modelByKey.get(tipKey) : undefined;

    const renderTipContent = (model: TreemapCellModel<T>) => {
        if (renderTooltip) return renderTooltip(model.info);
        const { info, item } = model;
        const pathPrefix = info.path.slice(0, -1);
        const showColorValue = item.colorValue !== null && (colorMode === 'diverging' || colorMode === 'value');
        return (
            <>
                {pathPrefix.length > 0 && <div className="eui-treemap-tooltip-path">{pathPrefix.join(' › ')}</div>}
                <div className="eui-treemap-tooltip-title">
                    <span className="eui-treemap-tooltip-swatch" style={{ backgroundColor: model.color }} aria-hidden="true" />
                    <span>{item.label}</span>
                </div>
                <div className="eui-treemap-tooltip-row">
                    <span>{valueLabel ?? 'Value'}</span>
                    <strong>{model.formattedValue}</strong>
                </div>
                {item.parent && (
                    <div className="eui-treemap-tooltip-row">
                        <span>Share of {item.parent.label}</span>
                        <strong>{model.formattedPercent}</strong>
                    </div>
                )}
                {item.parent && item.parent !== tree.root && (
                    <div className="eui-treemap-tooltip-row">
                        <span>Share of total</span>
                        <strong>{formatPercent(info.percentOfTotal)}</strong>
                    </div>
                )}
                {showColorValue && (
                    <div className="eui-treemap-tooltip-row">
                        <span>{colorValueLabel}</span>
                        <strong>{formatColorValue ? formatColorValue(item.colorValue as number, info) : defaultFormatValue(item.colorValue as number)}</strong>
                    </div>
                )}
                {model.drillable && <div className="eui-treemap-tooltip-hint">{`${item.children.length} items · click or press Enter to open`}</div>}
            </>
        );
    };

    const isEmpty = !loading && total <= 0;
    const tabbableKey = focusedKey && modelByKey.has(focusedKey) ? focusedKey : (models[0]?.key ?? null);
    const placeholders = useMemo(() => (loading ? placeholderRects(plotSize.width, plotSize.height, effectiveGap || 2) : []), [loading, plotSize.width, plotSize.height, effectiveGap]);
    const animated = animate && !reducedMotion;
    const showTrail = drillDown && showBreadcrumb && !isEmpty && tree.root.children.some((child) => child.children.length > 0);
    const countLabel = `${viewRoot.children.length} ${viewRoot.children.length === 1 ? 'item' : 'items'}`;
    const summary =
        ariaLabel ??
        `Treemap of ${viewRoot.label}, ${countLabel}, total ${valueLabel ? `${valueLabel} ` : ''}${formatValue ? formatValue(viewRoot.value, infoFor(viewRoot)) : defaultFormatValue(viewRoot.value)}`;

    const styleVars: CssVars = {
        '--eui-treemap-radius': `${effectiveRadius}px`,
        '--eui-treemap-duration': `${Math.max(0, animationDuration)}ms`,
        '--eui-treemap-header': `${effectiveHeader}px`,
        width: toCss(width),
        ...style,
    };

    const legendNode =
        legend && !isEmpty && !loading ? (
            <TreemapLegend position={legendPosition} swatches={legendData.swatches} scale={legendData.scale} activeKey={activeLegendKey} onSwatchEnter={setLegendKey} />
        ) : null;

    return (
        <div
            ref={ref}
            {...rest}
            className={cn(
                'eui-treemap',
                `eui-treemap-${appearance}`,
                `eui-treemap-${size}`,
                `eui-treemap-legend-at-${legendPosition}`,
                {
                    'eui-treemap-animate': animated,
                    'eui-treemap-highlighting': highlighting,
                    'eui-treemap-fit-labels': fitLabels,
                },
                className,
            )}
            style={styleVars}
        >
            {showTrail && <TreemapBreadcrumb trail={trail} onNavigate={navigateTrail} />}
            {legendPosition === 'top' && legendNode}
            <div className="eui-treemap-body">
                <div
                    ref={setPlot}
                    className="eui-treemap-plot"
                    style={{ height: toCss(height) }}
                    role={loading ? 'status' : isEmpty ? undefined : 'tree'}
                    aria-label={loading ? 'Loading treemap' : isEmpty ? undefined : summary}
                    aria-multiselectable={!loading && !isEmpty && selectionMode === 'multiple' ? true : undefined}
                    aria-busy={loading || undefined}
                    onPointerDown={(event) => {
                        pointerTypeRef.current = event.pointerType;
                    }}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    onClick={handleClick}
                    onKeyDown={handleKeyDown}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                >
                    {loading &&
                        placeholders.map((rect, index) => (
                            <div
                                key={`p${index}`}
                                className="eui-treemap-placeholder"
                                aria-hidden="true"
                                style={{ transform: `translate(${rect.x}px, ${rect.y}px)`, width: `${rect.width}px`, height: `${rect.height}px` }}
                            />
                        ))}
                    {isEmpty && (
                        <div className="eui-treemap-empty" role="status">
                            {emptyMessage}
                        </div>
                    )}
                    {!loading &&
                        models.map((model) => (
                            <TreemapCell<T>
                                key={model.key}
                                model={model}
                                tabbable={model.key === tabbableKey}
                                selectable={selectionMode !== 'none'}
                                actionable={actionable}
                                selected={selectedSet.has(model.key)}
                                hovered={model.key === hoveredKey}
                                dimmed={highlighting && !isHot(model)}
                                showPercent={showPercent}
                                labelPosition={labelPosition}
                                renderLabel={renderLabel}
                                renderCell={renderCell}
                            />
                        ))}
                </div>
                {legendPosition === 'right' && legendNode}
            </div>
            {legendPosition === 'bottom' && legendNode}
            <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                {announcement}
            </span>
            {tooltip && (
                <TreemapTooltip ref={tooltipRef} id={tooltipId} anchorRef={anchorRef} open={Boolean(tipModel) && !loading}>
                    {tipModel ? renderTipContent(tipModel) : null}
                </TreemapTooltip>
            )}
        </div>
    );
};

const Treemap = forwardRef(TreemapInner) as <T = unknown>(props: TreemapProps<T> & { ref?: React.Ref<HTMLDivElement> }) => React.ReactElement | null;

(Treemap as { displayName?: string }).displayName = 'Treemap';

export { Treemap };
