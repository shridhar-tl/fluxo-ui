import { isToneColor } from '../../utils/color-tone';
import type { ToneColor } from '../../utils/color-tone';
import type { WaffleFillDirection, WaffleIcon, WafflePattern, WaffleSegment, WaffleStartCorner } from './waffle-types';

export const emptySegmentId = '__empty';

export const defaultLocale = 'en-US';

export const defaultPalette = ['var(--eui-primary)', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

const toneMap: Record<ToneColor, string> = {
    default: 'var(--eui-text-muted)',
    primary: 'var(--eui-primary)',
    secondary: 'var(--eui-text-muted)',
    success: '#15803d',
    warning: '#b45309',
    danger: '#dc2626',
    info: '#0e7490',
};

const epsilon = 1e-9;

export const resolveColor = (color: string | undefined, fallback: string): string => {
    if (!color) return fallback;
    return isToneColor(color) ? toneMap[color] : color;
};

export const sanitizeCount = (value: number | undefined, fallback: number): number => {
    if (value === undefined || !Number.isFinite(value)) return fallback;
    return Math.max(1, Math.floor(value));
};

export const sanitizeValue = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

export interface NormalizedSegment {
    id: string;
    index: number;
    label: string;
    value: number;
    color: string;
    icon?: WaffleIcon;
    hidden: boolean;
}

export const normalizeSegments = (data: WaffleSegment[], palette: string[], hidden: Set<string>): NormalizedSegment[] => {
    const used = new Set<string>();
    const colors = palette.length ? palette : defaultPalette;
    return data.map((segment, index) => {
        const base = segment.id !== undefined && segment.id !== '' ? String(segment.id) : `segment-${index}`;
        let id = base;
        let suffix = index;
        while (used.has(id) || id === emptySegmentId) {
            id = `${base}-${suffix}`;
            suffix += 1;
        }
        used.add(id);
        return {
            id,
            index,
            label: segment.label ?? `Segment ${index + 1}`,
            value: sanitizeValue(segment.value),
            color: resolveColor(segment.color, colors[index % colors.length]),
            icon: segment.icon,
            hidden: hidden.has(id),
        };
    });
};

export interface SegmentAllocation {
    slots: number;
    fraction: number;
}

export interface WaffleCellData {
    order: number;
    row: number;
    col: number;
    segment: number;
    fill: number;
    axis: 'x' | 'y';
    forward: boolean;
}

export interface WaffleLayout {
    rows: number;
    columns: number;
    allocations: SegmentAllocation[];
    filledSlots: number;
    remainderSlots: number;
    remainderValue: number;
    cells: WaffleCellData[];
    unit: number | null;
    fullDenominator: number;
}

export interface WaffleLayoutInput {
    segments: NormalizedSegment[];
    rows: number;
    columns: number;
    rowsExplicit: boolean;
    total?: number;
    unitValue?: number;
    partialCells: boolean;
    keepSmallSegments: boolean;
    maxCells: number;
    fillDirection: WaffleFillDirection;
    startCorner: WaffleStartCorner;
    pattern: WafflePattern;
}

const largestRemainder = (exacts: number[], target: number, weights: number[]): number[] => {
    const result = exacts.map((value) => Math.floor(value + epsilon));
    let remaining = target - result.reduce((sum, value) => sum + value, 0);
    if (remaining <= 0) return result;
    const order = exacts
        .map((value, index) => ({ index, remainder: value - result[index], weight: weights[index] }))
        .filter((entry) => entry.weight > 0)
        .sort((a, b) => b.remainder - a.remainder || b.weight - a.weight || a.index - b.index);
    for (let i = 0; i < order.length && remaining > 0; i += 1) {
        result[order[i].index] += 1;
        remaining -= 1;
    }
    return result;
};

const ensureSmallSegments = (cells: number[], weights: number[], capacity: number): number[] => {
    const result = [...cells];
    let free = capacity - result.reduce((sum, value) => sum + value, 0);
    weights.forEach((weight, index) => {
        if (weight <= 0 || result[index] > 0) return;
        let donor = -1;
        result.forEach((count, candidate) => {
            if (count > 1 && (donor === -1 || count > result[donor])) donor = candidate;
        });
        if (donor >= 0) {
            result[donor] -= 1;
            result[index] = 1;
        } else if (free > 0) {
            result[index] = 1;
            free -= 1;
        }
    });
    return result;
};

export const cellPosition = (
    order: number,
    rows: number,
    columns: number,
    direction: WaffleFillDirection,
    corner: WaffleStartCorner,
    pattern: WafflePattern,
): { row: number; col: number; axis: 'x' | 'y'; forward: boolean } => {
    const lineLength = direction === 'row' ? columns : rows;
    const line = Math.floor(order / lineLength);
    let offset = order % lineLength;
    let forward = true;
    if (pattern === 'snake' && line % 2 === 1) {
        offset = lineLength - 1 - offset;
        forward = false;
    }
    let row = direction === 'row' ? line : offset;
    let col = direction === 'row' ? offset : line;
    const fromRight = corner.endsWith('right');
    const fromBottom = corner.startsWith('bottom');
    if (fromRight) col = columns - 1 - col;
    if (fromBottom) row = rows - 1 - row;
    if (direction === 'row' && fromRight) forward = !forward;
    if (direction === 'column' && fromBottom) forward = !forward;
    return { row, col, axis: direction === 'row' ? 'x' : 'y', forward };
};

const niceSteps = [1, 2, 2.5, 5, 10];

const niceCeil = (value: number): number => {
    if (value <= 1) return 1;
    const power = 10 ** Math.floor(Math.log10(value));
    const step = niceSteps.find((candidate) => candidate * power >= value - epsilon) ?? 10;
    return step * power;
};

interface UnitAllocation {
    allocations: SegmentAllocation[];
    filled: number;
    totalCells: number;
}

const allocateUnits = (segments: NormalizedSegment[], unit: number, total: number, partial: boolean, keepSmall: boolean): UnitAllocation => {
    const allocations = segments.map<SegmentAllocation>((segment) => {
        if (segment.hidden || segment.value <= 0) return { slots: 0, fraction: 1 };
        const exact = segment.value / unit;
        if (partial) {
            const slots = Math.max(1, Math.ceil(exact - epsilon));
            const whole = Math.floor(exact + epsilon);
            const fraction = exact - whole > epsilon ? exact - whole : 1;
            return { slots, fraction: Math.max(0.04, Math.min(1, fraction)) };
        }
        const rounded = Math.round(exact);
        return { slots: keepSmall ? Math.max(1, rounded) : rounded, fraction: 1 };
    });
    const filled = allocations.reduce((sum, allocation) => sum + allocation.slots, 0);
    const visibleSum = segments.reduce((sum, segment) => sum + (segment.hidden ? 0 : segment.value), 0);
    const totalCells = total > 0 ? Math.ceil(Math.max(total, visibleSum) / unit - epsilon) : 0;
    return { allocations, filled, totalCells: Math.max(totalCells, filled) };
};

export const computeLayout = (input: WaffleLayoutInput): WaffleLayout => {
    const { segments, partialCells, keepSmallSegments, maxCells, fillDirection, startCorner, pattern } = input;
    const cap = Math.max(1, Math.floor(maxCells));
    const columns = Math.min(input.columns, cap);
    const total = sanitizeValue(input.total);
    const fullSum = segments.reduce((sum, segment) => sum + segment.value, 0);
    const visibleSum = segments.reduce((sum, segment) => sum + (segment.hidden ? 0 : segment.value), 0);
    const fullDenominator = total > 0 ? Math.max(total, fullSum) : fullSum;
    const baseUnit = sanitizeValue(input.unitValue);

    let rows: number;
    let allocations: SegmentAllocation[];
    let filledSlots: number;
    let remainderSlots: number;
    let unit: number | null = null;

    if (baseUnit > 0) {
        let factor = 1;
        let result = allocateUnits(segments, baseUnit, total, partialCells, keepSmallSegments);
        if (result.totalCells > cap) {
            factor = niceCeil(result.totalCells / cap);
            result = allocateUnits(segments, baseUnit * factor, total, partialCells, keepSmallSegments);
            while (result.totalCells > cap) {
                factor = niceCeil(factor * 1.0001);
                result = allocateUnits(segments, baseUnit * factor, total, partialCells, keepSmallSegments);
            }
        }
        unit = baseUnit * factor;
        allocations = result.allocations;
        filledSlots = result.filled;
        const neededRows = Math.max(1, Math.ceil(result.totalCells / columns));
        rows = input.rowsExplicit ? Math.max(input.rows, neededRows) : neededRows;
        if (rows * columns > cap) rows = Math.max(neededRows, Math.floor(cap / columns));
        remainderSlots = result.totalCells - filledSlots;
    } else {
        rows = Math.max(1, Math.min(input.rows, Math.floor(cap / columns)));
        const capacity = rows * columns;
        const denominator = total > 0 ? Math.max(total, visibleSum) : visibleSum;
        const weights = segments.map((segment) => (segment.hidden ? 0 : segment.value));
        if (denominator <= 0) {
            allocations = segments.map(() => ({ slots: 0, fraction: 1 }));
            filledSlots = 0;
        } else {
            const exacts = weights.map((weight) => (weight / denominator) * capacity);
            const target = Math.min(capacity, Math.round(exacts.reduce((sum, value) => sum + value, 0)));
            let counts = largestRemainder(exacts, target, weights);
            if (keepSmallSegments) counts = ensureSmallSegments(counts, weights, capacity);
            allocations = counts.map((slots) => ({ slots, fraction: 1 }));
            filledSlots = counts.reduce((sum, value) => sum + value, 0);
        }
        remainderSlots = capacity - filledSlots;
    }

    const cells: WaffleCellData[] = [];
    let order = 0;
    allocations.forEach((allocation, segment) => {
        for (let i = 0; i < allocation.slots; i += 1) {
            const position = cellPosition(order, rows, columns, fillDirection, startCorner, pattern);
            cells.push({ order, segment, fill: i === allocation.slots - 1 ? allocation.fraction : 1, ...position });
            order += 1;
        }
    });
    for (let i = 0; i < remainderSlots; i += 1) {
        const position = cellPosition(order, rows, columns, fillDirection, startCorner, pattern);
        cells.push({ order, segment: -1, fill: 1, ...position });
        order += 1;
    }

    const remainderBase = total > 0 ? Math.max(total, visibleSum) : visibleSum;
    return {
        rows,
        columns,
        allocations,
        filledSlots,
        remainderSlots,
        remainderValue: Math.max(0, remainderBase - visibleSum),
        cells,
        unit,
        fullDenominator,
    };
};

export const createValueFormatter = (locale: string): ((value: number) => string) => {
    const options: Intl.NumberFormatOptions = { maximumFractionDigits: 2 };
    let formatter: Intl.NumberFormat;
    try {
        formatter = new Intl.NumberFormat(locale, options);
    } catch {
        formatter = new Intl.NumberFormat(defaultLocale, options);
    }
    return (value: number) => formatter.format(value);
};

export const defaultFormatPercent = (percent: number): string => {
    if (percent <= 0) return '0%';
    if (percent < 0.1) return '<0.1%';
    if (percent < 10) return `${Number(percent.toFixed(1))}%`;
    if (percent > 99.5 && percent < 100) return `${Number(percent.toFixed(1))}%`;
    return `${Math.round(percent)}%`;
};
