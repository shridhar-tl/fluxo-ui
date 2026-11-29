import React, { useMemo } from 'react';

import '../eui-base.scss';
import './Heatmap.scss';
import type { GridCell, GridModel } from './heatmap-model';
import { aggregateValues, finiteOr, toFinite } from './heatmap-scale';
import type { HeatmapAggregate, HeatmapCellDatum, HeatmapProps, HeatmapValue } from './heatmap-types';
import { HeatmapGrid } from './HeatmapGrid';

const placeholderRows = 7;
const placeholderColumns = 24;

type LabelFormatter = ((label: string, index: number) => string) | undefined;

interface MatrixOptions {
    data: HeatmapProps['data'];
    xLabels?: (string | number)[];
    yLabels?: (string | number)[];
    aggregate: HeatmapAggregate;
    formatXLabel: LabelFormatter;
    formatYLabel: LabelFormatter;
    xLabelInterval: number;
    loading: boolean;
}

interface Bucket {
    values: number[];
    label?: string;
    color?: string;
    meta?: unknown;
}

const isMatrixInput = (data: NonNullable<HeatmapProps['data']>): data is HeatmapValue[][] => data.some((row) => Array.isArray(row));

const uniqueOrder = (values: string[]) => {
    const seen = new Set<string>();
    const order: string[] = [];
    values.forEach((v) => {
        if (!seen.has(v)) {
            seen.add(v);
            order.push(v);
        }
    });
    return order;
};

const indexMap = (keys: string[]) => {
    const map = new Map<string, number>();
    keys.forEach((key, i) => {
        if (!map.has(key)) map.set(key, i);
    });
    return map;
};

const buildMatrixModel = ({ data, xLabels, yLabels, aggregate, formatXLabel, formatYLabel, xLabelInterval, loading }: MatrixOptions): GridModel => {
    const list = Array.isArray(data) ? data.filter((item) => item !== null && item !== undefined) : [];
    let xKeys: string[];
    let yKeys: string[];
    let valueAt: (r: number, c: number) => Bucket | null;
    let keyAt: (r: number, c: number) => string;

    if (list.length > 0 && isMatrixInput(list as NonNullable<HeatmapProps['data']>)) {
        const rows = list as HeatmapValue[][];
        const rowCount = Math.max(rows.length, yLabels?.length ?? 0);
        const columnCount = Math.max(rows.reduce((m, row) => Math.max(m, Array.isArray(row) ? row.length : 0), 0), xLabels?.length ?? 0);
        xKeys = Array.from({ length: columnCount }, (_, c) => (xLabels?.[c] !== undefined ? String(xLabels[c]) : String(c + 1)));
        yKeys = Array.from({ length: rowCount }, (_, r) => (yLabels?.[r] !== undefined ? String(yLabels[r]) : String(r + 1)));
        valueAt = (r, c) => {
            const row = rows[r];
            const value = Array.isArray(row) ? toFinite(row[c]) : null;
            return value === null ? null : { values: [value] };
        };
        keyAt = (r, c) => `${r}:${c}`;
    } else {
        const cells = list as HeatmapCellDatum[];
        xKeys = xLabels ? xLabels.map(String) : uniqueOrder(cells.map((d) => String(d.x)));
        yKeys = yLabels ? yLabels.map(String) : uniqueOrder(cells.map((d) => String(d.y)));
        const xIndex = indexMap(xKeys);
        const yIndex = indexMap(yKeys);
        const buckets = new Map<string, Bucket>();
        cells.forEach((d) => {
            if (typeof d !== 'object') return;
            const c = xIndex.get(String(d.x));
            const r = yIndex.get(String(d.y));
            if (c === undefined || r === undefined) return;
            const id = `${r}:${c}`;
            const bucket = buckets.get(id) ?? { values: [] };
            const value = toFinite(d.value);
            if (value !== null) bucket.values.push(value);
            if (d.label !== undefined) bucket.label = d.label;
            if (d.color !== undefined) bucket.color = d.color;
            if (d.meta !== undefined) bucket.meta = d.meta;
            buckets.set(id, bucket);
        });
        valueAt = (r, c) => buckets.get(`${r}:${c}`) ?? null;
        keyAt = (r, c) => `${yKeys[r]}::${xKeys[c]}`;
    }

    if (loading && (xKeys.length === 0 || yKeys.length === 0)) {
        xKeys = Array.from({ length: placeholderColumns }, (_, i) => String(i + 1));
        yKeys = Array.from({ length: placeholderRows }, (_, i) => String(i + 1));
    }

    const xTexts = xKeys.map((key, i) => (formatXLabel ? formatXLabel(key, i) : key));
    const yTexts = yKeys.map((key, i) => (formatYLabel ? formatYLabel(key, i) : key));
    const interval = Math.max(1, Math.floor(xLabelInterval));

    const cells: (GridCell | null)[][] = yKeys.map((y, r) =>
        xKeys.map((x, c) => {
            const bucket = valueAt(r, c);
            return {
                key: keyAt(r, c),
                row: r,
                column: c,
                x,
                y,
                value: bucket ? aggregateValues(bucket.values, aggregate) : null,
                ariaText: `${yTexts[r]}, ${xTexts[c]}`,
                label: bucket?.label,
                color: bucket?.color,
                meta: bucket?.meta,
            };
        }),
    );

    return {
        rows: yKeys.length,
        columns: xKeys.length,
        cells,
        columnLabels: xTexts.map((text, c) => ({ text, hidden: interval > 1 && c % interval !== 0 })),
        rowLabels: yTexts.map((text) => ({ text })),
    };
};

const Heatmap = React.forwardRef<HTMLDivElement, HeatmapProps>(
    (
        {
            data,
            xLabels,
            yLabels,
            aggregate = 'sum',
            cellSize = 'auto',
            cellHeight,
            minCellSize = 14,
            xAxisPosition = 'top',
            yAxisPosition = 'left',
            xLabelOrientation = 'horizontal',
            xLabelInterval = 1,
            formatXLabel,
            formatYLabel,
            xAxisTitle,
            yAxisTitle,
            rowSummary,
            columnSummary,
            summaryLabel,
            formatSummary,
            legend = 'gradient',
            loading = false,
            ...rest
        },
        ref,
    ) => {
        const model = useMemo(
            () => buildMatrixModel({ data, xLabels, yLabels, aggregate, formatXLabel, formatYLabel, xLabelInterval, loading }),
            [data, xLabels, yLabels, aggregate, formatXLabel, formatYLabel, xLabelInterval, loading],
        );

        const fluid = cellSize === 'auto' || typeof cellSize !== 'number';
        const fixedSize = fluid ? 0 : finiteOr(cellSize, 24, 4);
        const minSize = finiteOr(minCellSize, 14, 4);
        const safeHeight = cellHeight === undefined ? undefined : finiteOr(cellHeight, fixedSize || 24, 4);

        return (
            <HeatmapGrid
                ref={ref}
                {...rest}
                legend={legend}
                loading={loading}
                model={model}
                roleDescription="heatmap"
                fluid={fluid}
                cellTrack={fluid ? `minmax(${minSize}px, 1fr)` : `${fixedSize}px`}
                cellHeight={safeHeight ?? (fluid ? undefined : fixedSize)}
                columnAxis={xAxisPosition}
                rowAxis={yAxisPosition}
                columnLabelOrientation={xLabelOrientation}
                columnLabelAlign="center"
                xAxisTitle={xAxisTitle}
                yAxisTitle={yAxisTitle}
                rowSummary={rowSummary}
                columnSummary={columnSummary}
                summaryLabel={summaryLabel}
                formatSummary={formatSummary}
            />
        );
    },
);

Heatmap.displayName = 'Heatmap';

export { Heatmap };
