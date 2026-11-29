import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { getReadableTextColor } from '../../utils/color-tone';
import '../eui-base.scss';
import './Heatmap.scss';
import { cellAt, emptyLevel, firstCell, lastCell, rowEdge, stepCell, toCellInfo } from './heatmap-model';
import type { GridCell, GridModel, GridPosition } from './heatmap-model';
import { createHeatmapScale, finiteOr, getNumberFormatters, summarize } from './heatmap-scale';
import type { HeatmapCellInfo, HeatmapSharedProps, HeatmapSummary } from './heatmap-types';
import { HeatmapCellView } from './HeatmapCellView';
import type { CellDisplay } from './HeatmapCellView';
import { HeatmapLegend } from './HeatmapLegend';
import { HeatmapTooltip } from './HeatmapTooltip';
import { useStableId } from '../../hooks/useStableId';

export interface HeatmapGridProps extends HeatmapSharedProps {
    model: GridModel;
    roleDescription: string;
    cellTrack: string;
    cellHeight?: number;
    fluid: boolean;
    columnAxis: 'top' | 'bottom' | 'none';
    rowAxis: 'left' | 'right' | 'none';
    columnLabelOrientation: 'horizontal' | 'vertical';
    columnLabelAlign: 'center' | 'start';
    xAxisTitle?: string;
    yAxisTitle?: string;
    rowSummary?: HeatmapSummary;
    columnSummary?: HeatmapSummary;
    summaryLabel?: string;
    formatSummary?: (value: number) => string;
    initialScroll?: 'start' | 'end';
}

interface ActiveCell {
    pos: GridPosition;
    el: HTMLElement;
}

type CssVars = React.CSSProperties & Record<`--${string}`, string>;

const defaultRadius = { square: '0px', rounded: '3px', circle: '50%' } as const;

const resolveCellElement = (grid: HTMLElement | null, target: EventTarget | null): ActiveCell | null => {
    if (!grid || !(target instanceof Element)) return null;
    const el = target.closest<HTMLElement>('[data-heatmap-cell]');
    if (!el || !grid.contains(el)) return null;
    return { el, pos: { r: Number(el.dataset.r), c: Number(el.dataset.c) } };
};

const samePos = (a: GridPosition | null | undefined, b: GridPosition | null | undefined) => (a && b ? a.r === b.r && a.c === b.c : a === b);

const parseJson = <T,>(key: string): T | undefined => (key ? (JSON.parse(key) as T) : undefined);

const HeatmapGrid = forwardRef<HTMLDivElement, HeatmapGridProps>(
    (
        {
            model,
            roleDescription,
            cellTrack,
            cellHeight,
            fluid,
            columnAxis,
            rowAxis,
            columnLabelOrientation,
            columnLabelAlign,
            xAxisTitle,
            yAxisTitle,
            rowSummary,
            columnSummary,
            summaryLabel = 'Total',
            formatSummary,
            initialScroll = 'start',
            scheme,
            colors,
            reverse,
            scaleType,
            steps,
            thresholds,
            min,
            max,
            center,
            emptyColor,
            zeroIsEmpty,
            cellGap = 2,
            cellShape = 'rounded',
            cellRadius,
            cellStyle = 'fill',
            showValues = false,
            valueTextColor,
            formatValue,
            valueLabel,
            legend = 'gradient',
            legendPosition = 'bottom',
            legendLabels,
            legendTitle,
            interactiveLegend = true,
            highlight = 'cell',
            showTooltip = true,
            renderTooltip,
            renderCell,
            cellClassName,
            onCellClick,
            onCellHover,
            selectionMode = 'none',
            selectedKeys,
            defaultSelectedKeys,
            onSelectionChange,
            animate = true,
            loading = false,
            emptyMessage = 'No data to display',
            ariaLabel,
            locale,
            className,
            style,
            id,
        },
        ref,
    ) => {
        const rootRef = useRef<HTMLDivElement | null>(null);
        const gridRef = useRef<HTMLDivElement | null>(null);
        const scrollRef = useRef<HTMLDivElement | null>(null);
        const uid = useStableId();
        const tooltipId = `eui-heatmap-tip-${uid}`;

        const [active, setActiveState] = useState<ActiveCell | null>(null);
        const [focusPos, setFocusPos] = useState<GridPosition | null>(null);
        const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelectedKeys ?? []);
        const [hoverLevel, setHoverLevel] = useState<number | null>(null);
        const [pinnedLevel, setPinnedLevel] = useState<number | null>(null);
        const [announcement, setAnnouncement] = useState('');

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const values = useMemo(() => {
            const result: number[] = [];
            model.cells.forEach((row) => row.forEach((cell) => cell && cell.value !== null && result.push(cell.value)));
            return result;
        }, [model]);

        const colorsKey = colors ? JSON.stringify(colors) : '';
        const thresholdsKey = thresholds ? JSON.stringify(thresholds) : '';

        const scale = useMemo(
            () =>
                createHeatmapScale(values, {
                    scheme,
                    colors: parseJson<string[]>(colorsKey),
                    reverse,
                    scaleType,
                    steps,
                    thresholds: parseJson<number[]>(thresholdsKey),
                    min,
                    max,
                    center,
                    zeroIsEmpty,
                }),
            [values, scheme, colorsKey, reverse, scaleType, steps, thresholdsKey, min, max, center, zeroIsEmpty],
        );

        const numberFormatters = getNumberFormatters(locale);
        const format = formatValue ?? numberFormatters.format;
        const cellFormat = formatValue ?? numberFormatters.compact;
        const unit = valueLabel ? ` ${valueLabel}` : '';
        const bubbleStyle = cellStyle === 'bubble';
        const interactive = !loading;
        const hasValues = values.length > 0;

        const displays = useMemo<(CellDisplay | null)[][]>(
            () =>
                model.cells.map((row, r) =>
                    row.map((cell, c) => {
                        if (!cell) return null;
                        const delay = Math.min(c * 10 + r * 8, 800);
                        if (loading) {
                            return { background: '', ink: 'var(--eui-text-muted)', empty: true, level: emptyLevel, bubble: 0, ariaLabel: 'Loading', content: null, delay };
                        }
                        const empty = scale.isEmpty(cell.value);
                        const level = empty ? emptyLevel : scale.level(cell.value as number);
                        const t = empty ? 0 : scale.t(cell.value as number);
                        const tone = empty ? null : scale.color(t);
                        const background = cell.color ?? tone?.color ?? '';
                        const bubble = empty ? 0 : 0.22 + 0.78 * Math.sqrt(t);
                        let ink = valueTextColor ?? (cell.color ? getReadableTextColor(cell.color) : (tone?.ink ?? 'var(--eui-text-muted)'));
                        if (bubbleStyle && !valueTextColor && bubble < 0.75) ink = 'var(--eui-text)';
                        if (empty && !valueTextColor) ink = 'var(--eui-text-muted)';
                        const valueText = cell.value === null ? 'no data' : `${format(cell.value)}${unit}`;
                        const info: HeatmapCellInfo | null = renderCell || cellClassName ? toCellInfo(cell, level) : null;
                        const content = renderCell && info ? renderCell(info) : showValues && cell.value !== null ? cellFormat(cell.value) : null;
                        return {
                            background,
                            ink,
                            empty,
                            level,
                            bubble,
                            ariaLabel: `${cell.label ?? cell.ariaText}: ${valueText}`,
                            content,
                            className: info && cellClassName ? cellClassName(info) : undefined,
                            delay,
                        };
                    }),
                ),
            [model, loading, scale, valueTextColor, bubbleStyle, format, unit, renderCell, cellClassName, showValues, cellFormat],
        );

        const lookup = useMemo(() => {
            const map = new Map<string, HeatmapCellInfo>();
            model.cells.forEach((row, r) =>
                row.forEach((cell, c) => {
                    if (cell) map.set(cell.key, toCellInfo(cell, displays[r]?.[c]?.level ?? emptyLevel));
                }),
            );
            return map;
        }, [model, displays]);

        const infoAt = useCallback((pos: GridPosition): HeatmapCellInfo | null => {
            const cell = cellAt(model, pos);
            return cell ? (lookup.get(cell.key) ?? null) : null;
        }, [model, lookup]);

        const selectedList = selectedKeys ?? innerSelected;
        const selectedSet = useMemo(() => new Set(selectedList), [selectedList]);
        const selectable = selectionMode !== 'none';

        const activeCell = active && cellAt(model, active.pos) && active.el.isConnected ? active : null;
        const effectiveFocus = cellAt(model, focusPos) ? focusPos : firstCell(model, true);

        const activeRef = useRef<ActiveCell | null>(null);

        const setActive = useCallback(
            (next: ActiveCell | null) => {
                const prev = activeRef.current;
                if (samePos(prev?.pos, next?.pos) && prev?.el === next?.el) return;
                activeRef.current = next;
                setActiveState(next);
                onCellHover?.(next ? infoAt(next.pos) : null);
            },
            [infoAt, onCellHover],
        );

        useEffect(() => {
            if (!activeCell) return;
            const onPointerDown = (event: PointerEvent) => {
                if (rootRef.current && !rootRef.current.contains(event.target as Node)) setActive(null);
            };
            const onKeyDown = (event: KeyboardEvent) => {
                if (event.key === 'Escape') setActive(null);
            };
            document.addEventListener('pointerdown', onPointerDown);
            document.addEventListener('keydown', onKeyDown);
            return () => {
                document.removeEventListener('pointerdown', onPointerDown);
                document.removeEventListener('keydown', onKeyDown);
            };
        }, [activeCell, setActive]);

        useIsomorphicLayoutEffect(() => {
            const node = scrollRef.current;
            if (initialScroll === 'end' && node) node.scrollLeft = node.scrollWidth;
        }, [initialScroll, model.columns]);

        const toggleSelection = (key: string) => {
            const included = selectedList.includes(key);
            const next = selectionMode === 'single' ? (included ? [] : [key]) : included ? selectedList.filter((k) => k !== key) : [...selectedList, key];
            if (selectedKeys === undefined) setInnerSelected(next);
            onSelectionChange?.(
                next,
                next.map((k) => lookup.get(k)).filter((info): info is HeatmapCellInfo => Boolean(info)),
            );
            setAnnouncement(next.length ? `${next.length} ${next.length === 1 ? 'cell' : 'cells'} selected` : 'Selection cleared');
        };

        const activate = (pos: GridPosition, event: React.MouseEvent | React.KeyboardEvent) => {
            const info = infoAt(pos);
            if (!info) return;
            onCellClick?.(info, event);
            if (selectable) toggleSelection(info.key);
        };

        const focusCell = (pos: GridPosition) => {
            setFocusPos(pos);
            gridRef.current?.querySelector<HTMLElement>(`[data-r="${pos.r}"][data-c="${pos.c}"]`)?.focus();
        };

        const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
            if (!interactive || event.pointerType === 'touch') return;
            const hit = resolveCellElement(gridRef.current, event.target);
            if (hit) setActive(hit);
        };

        const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
            if (event.pointerType === 'mouse' && document.activeElement !== activeCell?.el) setActive(null);
        };

        const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
            if (!interactive) return;
            const hit = resolveCellElement(gridRef.current, event.target);
            if (!hit) return;
            setFocusPos(hit.pos);
            setActive(hit);
            activate(hit.pos, event);
        };

        const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (!interactive) return;
            const hit = resolveCellElement(gridRef.current, event.target);
            if (!hit) return;
            const { pos } = hit;
            const modifier = event.ctrlKey || event.metaKey;
            const horizontal = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
            let next: GridPosition | null;
            switch (event.key) {
                case 'ArrowRight':
                    next = stepCell(model, pos, 0, horizontal);
                    break;
                case 'ArrowLeft':
                    next = stepCell(model, pos, 0, -horizontal);
                    break;
                case 'ArrowDown':
                    next = stepCell(model, pos, 1, 0);
                    break;
                case 'ArrowUp':
                    next = stepCell(model, pos, -1, 0);
                    break;
                case 'Home':
                    next = modifier ? firstCell(model, false) : rowEdge(model, pos.r, false);
                    break;
                case 'End':
                    next = modifier ? lastCell(model) : rowEdge(model, pos.r, true);
                    break;
                case 'PageUp':
                    next = stepCell(model, { r: model.rows, c: pos.c }, -1, 0);
                    break;
                case 'PageDown':
                    next = stepCell(model, { r: -1, c: pos.c }, 1, 0);
                    break;
                case 'Enter':
                case ' ':
                    event.preventDefault();
                    activate(pos, event);
                    return;
                case 'Escape':
                    if (activeCell) {
                        event.preventDefault();
                        event.stopPropagation();
                        setActive(null);
                    }
                    return;
                default:
                    return;
            }
            event.preventDefault();
            if (next && !samePos(next, pos)) focusCell(next);
        };

        const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
            if (!interactive) return;
            const hit = resolveCellElement(gridRef.current, event.target);
            if (!hit) return;
            setFocusPos(hit.pos);
            setActive(hit);
        };

        const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
            if (!gridRef.current?.contains(event.relatedTarget as Node)) setActive(null);
        };

        const highlightLevel = hoverLevel ?? (pinnedLevel !== null && pinnedLevel < scale.buckets ? pinnedLevel : null);

        const toggleLevel = (level: number) => {
            const next = pinnedLevel === level ? null : level;
            setPinnedLevel(next);
            if (next === null) {
                setAnnouncement('Highlight cleared');
                return;
            }
            let count = 0;
            displays.forEach((row) => row.forEach((d) => d && d.level === next && count++));
            setAnnouncement(`Highlighting ${count} ${count === 1 ? 'cell' : 'cells'}`);
        };

        const rowSummaries = useMemo(
            () =>
                rowSummary
                    ? model.cells.map((row) => summarize(row.filter((cell): cell is GridCell => Boolean(cell && cell.value !== null)).map((cell) => cell.value as number), rowSummary))
                    : null,
            [model, rowSummary],
        );

        const columnSummaries = useMemo(() => {
            if (!columnSummary) return null;
            return Array.from({ length: model.columns }, (_, c) => {
                const columnValues: number[] = [];
                model.cells.forEach((row) => {
                    const cell = row[c];
                    if (cell && cell.value !== null) columnValues.push(cell.value);
                });
                return summarize(columnValues, columnSummary);
            });
        }, [model, columnSummary]);

        const grandTotal = useMemo(() => {
            if (!rowSummary || !columnSummary) return null;
            return summarize(values, columnSummary);
        }, [values, rowSummary, columnSummary]);

        const summaryFormat = formatSummary ?? format;
        const renderSummary = (value: number | null) => (value === null ? '—' : summaryFormat(value));

        const tracks: string[] = [];
        if (rowAxis === 'left') tracks.push('max-content');
        tracks.push(`repeat(${Math.max(1, model.columns)}, ${cellTrack})`);
        if (rowSummary) tracks.push('max-content');
        if (rowAxis === 'right') tracks.push('max-content');

        const hasEmptyCells = useMemo(() => displays.some((row) => row.some((d) => d?.empty)), [displays]);
        const showLegend = legend !== 'none' && hasValues && !loading;
        const legendVertical = legendPosition === 'right';
        const emptyLabel = zeroIsEmpty ? `0${unit}` : 'No data';

        const summaryText =
            ariaLabel ??
            (hasValues
                ? `${model.rows} by ${model.columns} heatmap, values from ${format(scale.min)} to ${format(scale.max)}${unit}`
                : `${model.rows} by ${model.columns} heatmap with no data`);

        const activeDisplay = activeCell ? displays[activeCell.pos.r]?.[activeCell.pos.c] : null;
        const activeGridCell = activeCell ? cellAt(model, activeCell.pos) : null;
        const activeInfo = activeCell ? infoAt(activeCell.pos) : null;

        const tooltipContent =
            activeGridCell && activeInfo ? (
                renderTooltip ? (
                    renderTooltip(activeInfo)
                ) : (
                    <>
                        <span className="eui-heatmap-tooltip-title">{activeGridCell.label ?? activeGridCell.ariaText}</span>
                        <span className="eui-heatmap-tooltip-value">
                            <span
                                className={cn('eui-heatmap-tooltip-swatch', { 'eui-heatmap-tooltip-swatch-empty': activeDisplay?.empty })}
                                style={activeDisplay && !activeDisplay.empty ? { backgroundColor: activeDisplay.background } : undefined}
                                aria-hidden="true"
                            />
                            {activeGridCell.value === null ? 'No data' : `${format(activeGridCell.value)}${unit}`}
                        </span>
                    </>
                )
            ) : null;

        const radius = cellRadius !== undefined ? `${finiteOr(cellRadius, 0, 0)}px` : (defaultRadius[cellShape] ?? defaultRadius.rounded);
        const rootStyle: CssVars = {
            '--eui-heatmap-gap': `${finiteOr(cellGap, 2, 0)}px`,
            '--eui-heatmap-radius': cellShape === 'circle' ? '50%' : radius,
            ...(cellHeight !== undefined ? { '--eui-heatmap-cell-h': `${cellHeight}px` } : null),
            ...(emptyColor ? { '--eui-heatmap-empty': emptyColor } : null),
            ...style,
        };

        const activeRow = highlight === 'crosshair' ? (activeCell?.pos.r ?? null) : null;
        const activeColumn = highlight === 'crosshair' ? (activeCell?.pos.c ?? null) : null;
        const hasGrid = model.rows > 0 && model.columns > 0;

        const renderLegend = (vertical: boolean) => (
            <HeatmapLegend
                scale={scale}
                mode={legend === 'steps' ? 'steps' : 'gradient'}
                vertical={vertical}
                title={legendTitle}
                labels={legendLabels}
                format={format}
                valueLabel={valueLabel}
                showEmpty={hasEmptyCells}
                emptyLabel={emptyLabel}
                interactive={interactiveLegend}
                activeLevel={highlightLevel}
                onHoverLevel={setHoverLevel}
                onToggleLevel={toggleLevel}
            />
        );

        const renderColumnHeaderRow = () => (
            <div role="row" className={cn('eui-heatmap-row', 'eui-heatmap-axis-row', `eui-heatmap-axis-row-${columnAxis}`)}>
                {rowAxis === 'left' && <div role="columnheader" className="eui-heatmap-corner" />}
                {model.columnLabels.map((label, c) => (
                    <div
                        key={c}
                        role="columnheader"
                        className={cn('eui-heatmap-col-label', `eui-heatmap-col-label-${columnLabelAlign}`, {
                            'eui-heatmap-col-label-vertical': columnLabelOrientation === 'vertical',
                            'eui-heatmap-label-active': activeColumn === c,
                        })}
                    >
                        {label.hidden ? <span className="eui-visually-hidden">{label.text}</span> : <span className="eui-heatmap-col-label-text">{label.text}</span>}
                    </div>
                ))}
                {rowSummary && (
                    <div role="columnheader" className="eui-heatmap-summary-label">
                        {summaryLabel}
                    </div>
                )}
                {rowAxis === 'right' && <div role="columnheader" className="eui-heatmap-corner" />}
            </div>
        );

        const renderRowHeader = (r: number) => {
            const label = model.rowLabels[r] ?? { text: '' };
            return (
                <div role="rowheader" className={cn('eui-heatmap-row-label', `eui-heatmap-row-label-${rowAxis}`, { 'eui-heatmap-label-active': activeRow === r })}>
                    {label.hidden ? <span className="eui-visually-hidden">{label.text}</span> : label.text}
                </div>
            );
        };

        return (
            <div
                ref={setRefs}
                id={id}
                className={cn(
                    'eui-heatmap',
                    `eui-heatmap-legend-pos-${legendPosition}`,
                    `eui-heatmap-shape-${cellShape}`,
                    `eui-heatmap-style-${cellStyle}`,
                    `eui-heatmap-highlight-${highlight}`,
                    {
                        'eui-heatmap-animate': animate,
                        'eui-heatmap-loading': loading,
                        'eui-heatmap-fluid': fluid,
                        'eui-heatmap-auto-height': cellHeight === undefined,
                        'eui-heatmap-clickable': interactive && (Boolean(onCellClick) || selectable),
                        'eui-heatmap-has-highlight-level': highlightLevel !== null,
                    },
                    className,
                )}
                style={rootStyle}
                aria-busy={loading || undefined}
            >
                {showLegend && legendPosition === 'top' && renderLegend(false)}
                <div className="eui-heatmap-body">
                    {yAxisTitle && hasGrid && (
                        <div className="eui-heatmap-axis-title eui-heatmap-axis-title-y" aria-hidden="true">
                            {yAxisTitle}
                        </div>
                    )}
                    <div className="eui-heatmap-main">
                        {xAxisTitle && hasGrid && columnAxis === 'top' && (
                            <div className="eui-heatmap-axis-title eui-heatmap-axis-title-x" aria-hidden="true">
                                {xAxisTitle}
                            </div>
                        )}
                        <div className="eui-heatmap-scroll" ref={scrollRef}>
                            {hasGrid && (
                                <div
                                    ref={gridRef}
                                    role="grid"
                                    aria-label={summaryText}
                                    aria-roledescription={roleDescription}
                                    aria-readonly={!selectable || undefined}
                                    aria-multiselectable={selectionMode === 'multiple' || undefined}
                                    className="eui-heatmap-grid"
                                    style={{ gridTemplateColumns: tracks.join(' ') }}
                                    onPointerMove={handlePointerMove}
                                    onPointerLeave={handlePointerLeave}
                                    onClick={handleClick}
                                    onKeyDown={handleKeyDown}
                                    onFocus={handleFocus}
                                    onBlur={handleBlur}
                                >
                                    {columnAxis !== 'none' && renderColumnHeaderRow()}
                                    {model.cells.map((row, r) => (
                                        <div key={r} role="row" className="eui-heatmap-row">
                                            {rowAxis === 'left' && renderRowHeader(r)}
                                            {row.map((cell, c) => (
                                                <HeatmapCellView
                                                    key={c}
                                                    row={r}
                                                    column={c}
                                                    display={cell ? displays[r][c] : null}
                                                    bubbleStyle={bubbleStyle}
                                                    focusable={interactive && samePos(effectiveFocus, { r, c })}
                                                    active={samePos(activeCell?.pos, { r, c }) && highlight !== 'none'}
                                                    cross={activeCell !== null && (activeRow === r || activeColumn === c)}
                                                    dim={highlightLevel !== null && (displays[r][c]?.level ?? highlightLevel) !== highlightLevel}
                                                    selected={selectable && cell ? selectedSet.has(cell.key) : undefined}
                                                    today={Boolean(cell?.isToday)}
                                                    describedBy={renderTooltip && showTooltip && samePos(activeCell?.pos, { r, c }) ? tooltipId : undefined}
                                                />
                                            ))}
                                            {rowSummaries && (
                                                <div role="gridcell" className="eui-heatmap-summary">
                                                    {renderSummary(rowSummaries[r])}
                                                </div>
                                            )}
                                            {rowAxis === 'right' && renderRowHeader(r)}
                                        </div>
                                    ))}
                                    {columnSummaries && (
                                        <div role="row" className="eui-heatmap-row eui-heatmap-summary-row">
                                            {rowAxis === 'left' && (
                                                <div role="rowheader" className="eui-heatmap-row-label eui-heatmap-row-label-left eui-heatmap-summary-label">
                                                    {summaryLabel}
                                                </div>
                                            )}
                                            {columnSummaries.map((value, c) => (
                                                <div key={c} role="gridcell" className="eui-heatmap-summary">
                                                    {renderSummary(value)}
                                                </div>
                                            ))}
                                            {rowSummaries && (
                                                <div role="gridcell" className="eui-heatmap-summary eui-heatmap-summary-total">
                                                    {renderSummary(grandTotal)}
                                                </div>
                                            )}
                                            {rowAxis === 'right' && (
                                                <div role="rowheader" className="eui-heatmap-row-label eui-heatmap-row-label-right eui-heatmap-summary-label">
                                                    {summaryLabel}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            {!loading && !hasValues && (
                                <div className={cn('eui-heatmap-empty-message', { 'eui-heatmap-empty-overlay': hasGrid })} role="status">
                                    {emptyMessage}
                                </div>
                            )}
                        </div>
                        {xAxisTitle && hasGrid && columnAxis !== 'top' && (
                            <div className="eui-heatmap-axis-title eui-heatmap-axis-title-x" aria-hidden="true">
                                {xAxisTitle}
                            </div>
                        )}
                    </div>
                    {showLegend && legendVertical && renderLegend(true)}
                </div>
                {showLegend && legendPosition === 'bottom' && renderLegend(false)}
                <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                    {announcement}
                </span>
                {showTooltip && interactive && (
                    <HeatmapTooltip anchor={activeCell?.el ?? null} id={tooltipId}>
                        {tooltipContent}
                    </HeatmapTooltip>
                )}
            </div>
        );
    },
);

HeatmapGrid.displayName = 'HeatmapGrid';

export { HeatmapGrid };
