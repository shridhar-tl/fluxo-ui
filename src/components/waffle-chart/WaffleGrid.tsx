import React, { memo, useMemo } from 'react';

import cn from 'classnames';

import type { NormalizedSegment, WaffleCellData, WaffleLayout } from './waffle-layout';
import type { WaffleAnimation, WaffleCellRenderProps, WaffleIcon, WaffleSegmentInfo, WaffleShape, WaffleVariant } from './waffle-types';
import { WaffleCell } from './WaffleCell';

type CssVars = React.CSSProperties & Record<`--${string}`, string>;

interface WaffleGridProps {
    layout: WaffleLayout;
    segments: NormalizedSegment[];
    infos: WaffleSegmentInfo[];
    emptyInfo: WaffleSegmentInfo;
    shape: WaffleShape;
    icon?: WaffleIcon;
    variant: WaffleVariant;
    emptyVariant: WaffleVariant;
    cellSize: number;
    gap: number;
    radius: number;
    strokeWidth: number;
    uid: string;
    highlight: number | null;
    showEmpty: boolean;
    animation: WaffleAnimation;
    animationKey: string;
    fluid: boolean;
    renderCell?: (cell: WaffleCellRenderProps) => React.ReactNode;
    svgRef: (node: SVGSVGElement | null) => void;
    onPointerMove?: (event: React.PointerEvent<SVGSVGElement>) => void;
    onPointerLeave?: (event: React.PointerEvent<SVGSVGElement>) => void;
    onClick?: () => void;
}

interface CellGroup {
    segment: number;
    variant: WaffleVariant;
    color?: string;
    content: React.ReactNode;
}

const clipRect = (cell: WaffleCellData, x: number, y: number, size: number) => {
    const amount = size * cell.fill;
    if (cell.axis === 'x') return { x: cell.forward ? x : x + size - amount, y, width: amount, height: size };
    return { x, y: cell.forward ? y : y + size - amount, width: size, height: amount };
};

const WaffleGridBase: React.FC<WaffleGridProps> = ({
    layout,
    segments,
    infos,
    emptyInfo,
    shape,
    icon,
    variant,
    emptyVariant,
    cellSize,
    gap,
    radius,
    strokeWidth,
    uid,
    highlight,
    showEmpty,
    animation,
    animationKey,
    fluid,
    renderCell,
    svgRef,
    onPointerMove,
    onPointerLeave,
    onClick,
}) => {
    const viewWidth = layout.columns * cellSize + (layout.columns - 1) * gap;
    const viewHeight = layout.rows * cellSize + (layout.rows - 1) * gap;
    const cascade = animation === 'cascade';

    const groups = useMemo<CellGroup[]>(() => {
        const pitch = cellSize + gap;
        const buckets = new Map<number, WaffleCellData[]>();
        layout.cells.forEach((cell) => {
            if (cell.segment === -1 && !showEmpty) return;
            const bucket = buckets.get(cell.segment);
            if (bucket) bucket.push(cell);
            else buckets.set(cell.segment, [cell]);
        });
        return [...buckets.entries()].map(([segment, cells]) => {
            const isEmpty = segment === -1;
            const groupVariant = isEmpty ? emptyVariant : variant;
            const groupIcon = (isEmpty ? undefined : segments[segment]?.icon) ?? icon;
            const usesIcon = shape === 'icon' && Boolean(groupIcon);
            const inset = groupVariant === 'outline' && !usesIcon && !renderCell ? strokeWidth / 2 : 0;
            const shapeClass = usesIcon ? 'eui-waffle-icon' : 'eui-waffle-shape';
            const info = isEmpty ? emptyInfo : infos[segment];
            const drawCell = (cell: WaffleCellData, x: number, y: number, isTrack: boolean) =>
                renderCell ? (
                    renderCell({ x, y, size: cellSize, index: cell.order, row: cell.row, column: cell.col, fill: cell.fill, isTrack, segment: info })
                ) : (
                    <WaffleCell
                        shape={shape}
                        x={x}
                        y={y}
                        size={cellSize}
                        radius={radius}
                        inset={inset}
                        icon={groupIcon}
                        className={shapeClass}
                    />
                );
            const content = cells.map((cell) => {
                const x = cell.col * pitch;
                const y = cell.row * pitch;
                const partial = cell.fill < 1;
                const clipId = `${uid}-clip-${cell.order}`;
                const cellStyle: CssVars | undefined = cascade ? { '--eui-waffle-i': String(cell.order) } : undefined;
                return (
                    <g key={cell.order} className="eui-waffle-cell" data-cell={cell.order} style={cellStyle}>
                        {partial ? (
                            <>
                                <clipPath id={clipId}>
                                    <rect {...clipRect(cell, x, y, cellSize)} />
                                </clipPath>
                                <g className="eui-waffle-track-layer">{drawCell(cell, x, y, true)}</g>
                                <g clipPath={`url(#${clipId})`}>{drawCell(cell, x, y, false)}</g>
                            </>
                        ) : (
                            drawCell(cell, x, y, false)
                        )}
                    </g>
                );
            });
            return { segment, variant: groupVariant, color: isEmpty ? undefined : segments[segment]?.color, content };
        });
    }, [layout.cells, segments, infos, emptyInfo, shape, icon, variant, emptyVariant, cellSize, gap, radius, strokeWidth, uid, showEmpty, cascade, renderCell]);

    return (
        <svg
            ref={svgRef}
            className="eui-waffle-svg"
            viewBox={`0 0 ${viewWidth} ${viewHeight}`}
            width={fluid ? '100%' : viewWidth}
            height={fluid ? undefined : viewHeight}
            preserveAspectRatio="xMinYMin meet"
            aria-hidden="true"
            focusable="false"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
            onPointerLeave={onPointerLeave}
            onClick={onClick}
        >
            <g key={animationKey}>
                {groups.map((group) => (
                    <g
                        key={group.segment}
                        className={cn('eui-waffle-segment', `eui-waffle-v-${group.variant}`, {
                            'eui-waffle-empty': group.segment === -1,
                            'eui-waffle-segment-active': highlight === group.segment,
                        })}
                        style={group.color ? { color: group.color } : undefined}
                    >
                        {group.content}
                    </g>
                ))}
            </g>
        </svg>
    );
};

const WaffleGrid = memo(WaffleGridBase);

export { WaffleGrid };
