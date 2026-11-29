import React, { forwardRef, useCallback, useMemo, useRef, useState } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './waffle-chart.scss';
import { useStableId } from '../../hooks/useStableId';
import { useWaffleInteraction } from './use-waffle-interaction';
import {
    computeLayout,
    createValueFormatter,
    defaultFormatPercent,
    defaultLocale,
    defaultPalette,
    emptySegmentId,
    normalizeSegments,
    resolveColor,
    sanitizeCount,
    sanitizeValue,
} from './waffle-layout';
import { buildEmptyInfo, buildInfos, buildLegendItems, buildSummary, buildUnitCaption, describeSegment } from './waffle-text';
import type { WaffleFormatters } from './waffle-text';
import type { WaffleChartProps, WaffleSegment } from './waffle-types';
import { WaffleGrid } from './WaffleGrid';
import { WaffleLegend } from './WaffleLegend';
import { WaffleTooltip } from './WaffleTooltip';

type CssVars = React.CSSProperties & Record<`--${string}`, string>;

const emptyHidden: string[] = [];
const noHidden = new Set<string>();
const defaultRows = 10;
const defaultColumns = 10;
const defaultCellSize = 20;
const defaultGap = 3;
const defaultStrokeWidth = 1.5;
const defaultMaxCells = 2500;
const emptyColorVar = 'var(--eui-waffle-empty)';

const positiveOr = (value: number | undefined, fallback: number): number => (value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback);

const WaffleChart = forwardRef<HTMLDivElement, WaffleChartProps>(
    (
        {
            data,
            value,
            max,
            label = 'Value',
            color = 'primary',
            total,
            rows,
            columns,
            unitValue,
            unitLabel,
            showUnitCaption = true,
            maxCells = defaultMaxCells,
            partialCells = false,
            keepSmallSegments = true,
            cellSize = defaultCellSize,
            cellGap = defaultGap,
            cellRadius,
            strokeWidth = defaultStrokeWidth,
            width,
            shape = 'rounded',
            icon,
            variant = 'solid',
            emptyVariant,
            colors,
            emptyColor,
            showEmpty = true,
            emptyLabel = 'Remaining',
            fillDirection = 'row',
            startCorner = 'top-left',
            pattern = 'linear',
            legend,
            legendValue = 'percent',
            showEmptyInLegend,
            toggleable = false,
            hiddenIds,
            defaultHiddenIds,
            onHiddenChange,
            title,
            headline,
            caption,
            animation = 'cascade',
            animationDuration = 700,
            interactive = true,
            tooltip = true,
            activeId,
            onSegmentHover,
            onSegmentClick,
            formatValue,
            locale = defaultLocale,
            formatPercent,
            renderTooltip,
            renderCell,
            ariaLabel,
            valueLabel,
            className,
            style,
            ...rest
        },
        ref,
    ) => {
        const uid = useStableId();
        const tooltipId = `eui-waffle-tip-${uid}`;
        const titleId = `eui-waffle-title-${uid}`;
        const rootRef = useRef<HTMLDivElement | null>(null);
        const [svgElement, setSvgElement] = useState<SVGSVGElement | null>(null);
        const [internalHidden, setInternalHidden] = useState<string[]>(defaultHiddenIds ?? emptyHidden);

        const setRefs = useCallback(
            (node: HTMLDivElement | null) => {
                rootRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );

        const singleMode = data === undefined && value !== undefined;
        const hiddenList = hiddenIds ?? internalHidden;
        const hiddenSet = useMemo(() => (singleMode ? noHidden : new Set(hiddenList)), [singleMode, hiddenList]);
        const palette = colors && colors.length ? colors : defaultPalette;

        const sourceData = useMemo<WaffleSegment[]>(
            () => (singleMode ? [{ id: 'value', label, value: sanitizeValue(value), color: resolveColor(color, 'var(--eui-primary)') }] : (data ?? [])),
            [singleMode, label, value, color, data],
        );

        const segments = useMemo(() => normalizeSegments(sourceData, palette, hiddenSet), [sourceData, palette, hiddenSet]);

        const unitMode = sanitizeValue(unitValue) > 0;
        const effectiveTotal = singleMode ? positiveOr(max, 100) : total;
        const size = positiveOr(cellSize, defaultCellSize);
        const gap = cellGap !== undefined && Number.isFinite(cellGap) && cellGap >= 0 ? cellGap : defaultGap;
        const stroke = positiveOr(strokeWidth, defaultStrokeWidth);

        const layout = useMemo(
            () =>
                computeLayout({
                    segments,
                    rows: sanitizeCount(rows, unitMode ? 1 : defaultRows),
                    columns: sanitizeCount(columns, defaultColumns),
                    rowsExplicit: rows !== undefined && Number.isFinite(rows),
                    total: effectiveTotal,
                    unitValue,
                    partialCells: unitMode && partialCells,
                    keepSmallSegments,
                    maxCells: positiveOr(maxCells, defaultMaxCells),
                    fillDirection,
                    startCorner,
                    pattern,
                }),
            [segments, rows, columns, unitMode, effectiveTotal, unitValue, partialCells, keepSmallSegments, maxCells, fillDirection, startCorner, pattern],
        );

        const localeFormat = useMemo(() => createValueFormatter(locale), [locale]);
        const formatters = useMemo<WaffleFormatters>(
            () => ({ value: formatValue ?? localeFormat, percent: formatPercent ?? defaultFormatPercent, unitLabel }),
            [formatValue, localeFormat, formatPercent, unitLabel],
        );

        const infos = useMemo(() => buildInfos(segments, layout), [segments, layout]);
        const emptyInfo = useMemo(() => buildEmptyInfo(layout, emptyLabel, emptyColorVar), [layout, emptyLabel]);
        const hasEmpty = showEmpty && layout.remainderSlots > 0;

        const navigable = useMemo(() => {
            const list = segments.filter((segment) => !segment.hidden && segment.value > 0).map((segment) => segment.index);
            if (hasEmpty) list.push(-1);
            return list;
        }, [segments, hasEmpty]);

        const infoFor = useCallback((index: number) => (index === -1 ? emptyInfo : (infos[index] ?? null)), [emptyInfo, infos]);
        const canInteract = interactive && navigable.length > 0;

        const interaction = useWaffleInteraction({
            layout,
            navigable,
            enabled: canInteract,
            cellSize: size,
            gap,
            rootRef,
            infoFor,
            onSegmentHover,
            onSegmentClick,
        });

        const controlledIndex = useMemo<number | null | undefined>(() => {
            if (activeId === undefined) return undefined;
            if (activeId === null) return null;
            if (activeId === emptySegmentId) return hasEmpty ? -1 : null;
            const found = segments.find((segment) => segment.id === activeId && !segment.hidden);
            return found ? found.index : null;
        }, [activeId, segments, hasEmpty]);

        const highlight = controlledIndex !== undefined ? controlledIndex : interaction.activeIndex;

        const toggleSegment = useCallback(
            (key: string) => {
                const next = hiddenList.includes(key) ? hiddenList.filter((id) => id !== key) : [...hiddenList, key];
                if (hiddenIds === undefined) setInternalHidden(next);
                onHiddenChange?.(next);
            },
            [hiddenList, hiddenIds, onHiddenChange],
        );

        const titleText = typeof title === 'string' ? title : undefined;
        const summary = buildSummary({ ariaLabel, valueLabel, infos, emptyInfo: hasEmpty ? emptyInfo : null, layout, formatters });
        const legendPosition = legend ?? (singleMode ? 'none' : 'bottom');
        const includeEmptyInLegend = showEmpty && (showEmptyInLegend ?? (singleMode || sanitizeValue(total) > 0));

        const legendItems = useMemo(
            () =>
                legendPosition === 'none'
                    ? []
                    : buildLegendItems({
                          infos,
                          segments,
                          layout,
                          emptyInfo: includeEmptyInLegend ? emptyInfo : null,
                          icon,
                          mode: legendValue,
                          toggleable: toggleable && !singleMode,
                          formatters,
                      }),
            [legendPosition, infos, segments, layout, includeEmptyInLegend, emptyInfo, icon, legendValue, toggleable, singleMode, formatters],
        );

        const animationKey = useMemo(
            () => `${layout.rows}x${layout.columns}:${layout.allocations.map((allocation) => `${allocation.slots}/${allocation.fraction}`).join(',')}`,
            [layout],
        );

        const { activeInfo, anchor } = interaction;
        const activeText = activeInfo ? describeSegment(activeInfo, formatters) : '';
        const unitCaption = showUnitCaption ? buildUnitCaption(layout, formatters) : null;
        const fluid = width !== undefined;
        const radius = cellRadius !== undefined && Number.isFinite(cellRadius) ? Math.max(0, cellRadius) : shape === 'square' ? 0 : size * 0.22;
        const showTooltip = canInteract && tooltip && anchor !== null && activeInfo !== null;
        const viewWidth = layout.columns * size + (layout.columns - 1) * gap;
        const duration = Math.max(0, Number.isFinite(animationDuration) ? animationDuration : 0);

        const styleVars: CssVars = {
            '--eui-waffle-duration': `${duration}ms`,
            '--eui-waffle-step': `${duration / Math.max(1, layout.cells.length)}ms`,
            '--eui-waffle-stroke': `${stroke}px`,
            ...(emptyColor ? { '--eui-waffle-empty': emptyColor } : null),
            ...style,
        };

        const hasCaption = caption !== undefined || unitCaption !== null;

        return (
            <div
                ref={setRefs}
                role={title !== undefined ? 'figure' : undefined}
                aria-labelledby={title !== undefined ? titleId : undefined}
                {...rest}
                className={cn(
                    'eui-waffle',
                    `eui-waffle-legend-at-${legendPosition}`,
                    `eui-waffle-anim-${animation}`,
                    {
                        'eui-waffle-has-active': highlight !== null,
                        'eui-waffle-interactive': canInteract,
                        'eui-waffle-clickable': canInteract && Boolean(onSegmentClick),
                    },
                    className,
                )}
                style={styleVars}
            >
                {(title !== undefined || headline !== undefined) && (
                    <div className="eui-waffle-header">
                        {title !== undefined && (
                            <div id={titleId} className="eui-waffle-title">
                                {title}
                            </div>
                        )}
                        {headline !== undefined && <div className="eui-waffle-headline">{headline}</div>}
                    </div>
                )}
                <div className="eui-waffle-body">
                    <div
                        className="eui-waffle-grid"
                        style={fluid ? { width: typeof width === 'number' ? `${width}px` : width } : undefined}
                        role={canInteract ? 'group' : 'img'}
                        aria-roledescription={canInteract ? 'waffle chart' : undefined}
                        aria-label={summary}
                        aria-describedby={showTooltip ? tooltipId : undefined}
                        tabIndex={canInteract ? 0 : undefined}
                        onKeyDown={interaction.handleKeyDown}
                        onFocus={interaction.handleFocus}
                        onBlur={interaction.handleBlur}
                    >
                        <WaffleGrid
                            layout={layout}
                            segments={segments}
                            infos={infos}
                            emptyInfo={emptyInfo}
                            shape={shape}
                            icon={icon}
                            variant={variant}
                            emptyVariant={emptyVariant ?? (variant === 'outline' ? 'outline' : 'solid')}
                            cellSize={size}
                            gap={gap}
                            radius={radius}
                            strokeWidth={stroke}
                            uid={uid}
                            highlight={highlight}
                            showEmpty={showEmpty}
                            animation={animation}
                            animationKey={animationKey}
                            fluid={fluid}
                            renderCell={renderCell}
                            svgRef={setSvgElement}
                            onPointerMove={canInteract ? interaction.handlePointerMove : undefined}
                            onPointerLeave={canInteract ? interaction.handlePointerLeave : undefined}
                            onClick={canInteract ? interaction.handleClick : undefined}
                        />
                    </div>
                    {legendItems.length > 0 && legendPosition !== 'none' && (
                        <WaffleLegend
                            items={legendItems}
                            shape={shape}
                            position={legendPosition}
                            activeIndex={highlight}
                            label={titleText ? `${titleText} legend` : 'Chart legend'}
                            onToggle={toggleSegment}
                            onHover={interaction.handleLegendHover}
                        />
                    )}
                </div>
                {hasCaption && (
                    <div className="eui-waffle-caption">
                        {caption}
                        {caption !== undefined && unitCaption !== null && <span aria-hidden="true"> · </span>}
                        {unitCaption}
                    </div>
                )}
                {canInteract && (
                    <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                        {activeText}
                    </span>
                )}
                {showTooltip && activeInfo && (
                    <WaffleTooltip svg={svgElement} anchor={anchor} viewWidth={viewWidth} id={tooltipId}>
                        {renderTooltip ? renderTooltip(activeInfo) : activeText}
                    </WaffleTooltip>
                )}
            </div>
        );
    },
);

WaffleChart.displayName = 'WaffleChart';

export { WaffleChart };
