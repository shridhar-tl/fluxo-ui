import type { HeatmapCellInfo } from './heatmap-types';

export interface GridCell {
    key: string;
    row: number;
    column: number;
    x: string;
    y: string;
    value: number | null;
    ariaText: string;
    label?: string;
    color?: string;
    meta?: unknown;
    date?: string;
    isToday?: boolean;
}

export interface GridAxisLabel {
    text: string;
    hidden?: boolean;
}

export interface GridModel {
    rows: number;
    columns: number;
    cells: (GridCell | null)[][];
    columnLabels: GridAxisLabel[];
    rowLabels: GridAxisLabel[];
}

export interface GridPosition {
    r: number;
    c: number;
}

export const toCellInfo = (cell: GridCell, level: number): HeatmapCellInfo => ({
    key: cell.key,
    row: cell.row,
    column: cell.column,
    x: cell.x,
    y: cell.y,
    value: cell.value,
    level,
    label: cell.label,
    date: cell.date,
    meta: cell.meta,
});

export const cellAt = (model: GridModel, pos: GridPosition | null): GridCell | null =>
    pos ? (model.cells[pos.r]?.[pos.c] ?? null) : null;

export const firstCell = (model: GridModel, preferValue: boolean): GridPosition | null => {
    let fallback: GridPosition | null = null;
    for (let r = 0; r < model.rows; r++) {
        for (let c = 0; c < model.columns; c++) {
            const cell = model.cells[r]?.[c];
            if (!cell) continue;
            if (!preferValue || cell.value !== null) return { r, c };
            if (!fallback) fallback = { r, c };
        }
    }
    return fallback;
};

export const lastCell = (model: GridModel): GridPosition | null => {
    for (let r = model.rows - 1; r >= 0; r--) {
        for (let c = model.columns - 1; c >= 0; c--) {
            if (model.cells[r]?.[c]) return { r, c };
        }
    }
    return null;
};

export const stepCell = (model: GridModel, from: GridPosition, dr: number, dc: number): GridPosition => {
    let r = from.r + dr;
    let c = from.c + dc;
    while (r >= 0 && r < model.rows && c >= 0 && c < model.columns) {
        if (model.cells[r]?.[c]) return { r, c };
        r += dr;
        c += dc;
    }
    return from;
};

export const rowEdge = (model: GridModel, row: number, end: boolean): GridPosition | null => {
    const cells = model.cells[row] ?? [];
    if (end) {
        for (let c = model.columns - 1; c >= 0; c--) if (cells[c]) return { r: row, c };
    } else {
        for (let c = 0; c < model.columns; c++) if (cells[c]) return { r: row, c };
    }
    return null;
};

export const emptyLevel = -1;
