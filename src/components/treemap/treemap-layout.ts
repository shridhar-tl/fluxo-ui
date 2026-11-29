import type { TreemapDisplay, TreemapLayout, TreemapRect } from './treemap-types';
import type { TreemapItem } from './treemap-utils';

export const goldenRatio = (1 + Math.sqrt(5)) / 2;

const dice = (values: number[], rect: TreemapRect, total: number, out: TreemapRect[], offset: number) => {
    let x = rect.x;
    const scale = total > 0 ? rect.width / total : 0;
    values.forEach((value, i) => {
        const width = value * scale;
        out[offset + i] = { x, y: rect.y, width, height: rect.height };
        x += width;
    });
};

const slice = (values: number[], rect: TreemapRect, total: number, out: TreemapRect[], offset: number) => {
    let y = rect.y;
    const scale = total > 0 ? rect.height / total : 0;
    values.forEach((value, i) => {
        const height = value * scale;
        out[offset + i] = { x: rect.x, y, width: rect.width, height };
        y += height;
    });
};

const sumOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

const squarify = (values: number[], rect: TreemapRect, ratio: number): TreemapRect[] => {
    const out: TreemapRect[] = new Array(values.length);
    let remaining = sumOf(values);
    let x0 = rect.x;
    let y0 = rect.y;
    const x1 = rect.x + rect.width;
    const y1 = rect.y + rect.height;
    let i0 = 0;
    const n = values.length;
    while (i0 < n) {
        const dx = x1 - x0;
        const dy = y1 - y0;
        let sumValue = values[i0];
        let i1 = i0 + 1;
        if (remaining <= 0 || dx <= 0 || dy <= 0) {
            for (let i = i0; i < n; i += 1) out[i] = { x: x0, y: y0, width: 0, height: 0 };
            break;
        }
        let minValue = sumValue;
        let maxValue = sumValue;
        const alpha = Math.max(dy / dx, dx / dy) / (remaining * ratio);
        let beta = sumValue * sumValue * alpha;
        let minRatio = Math.max(maxValue / beta, beta / minValue);
        for (; i1 < n; i1 += 1) {
            const nodeValue = values[i1];
            sumValue += nodeValue;
            if (nodeValue < minValue) minValue = nodeValue;
            if (nodeValue > maxValue) maxValue = nodeValue;
            beta = sumValue * sumValue * alpha;
            const newRatio = Math.max(maxValue / beta, beta / minValue);
            if (newRatio > minRatio) {
                sumValue -= nodeValue;
                break;
            }
            minRatio = newRatio;
        }
        const row = values.slice(i0, i1);
        if (dx < dy) {
            const height = i1 >= n ? dy : (dy * sumValue) / remaining;
            dice(row, { x: x0, y: y0, width: dx, height }, sumValue, out, i0);
            y0 += height;
        } else {
            const width = i1 >= n ? dx : (dx * sumValue) / remaining;
            slice(row, { x: x0, y: y0, width, height: dy }, sumValue, out, i0);
            x0 += width;
        }
        remaining -= sumValue;
        i0 = i1;
    }
    return out;
};

const binary = (values: number[], rect: TreemapRect): TreemapRect[] => {
    const out: TreemapRect[] = new Array(values.length);
    const sums = [0];
    values.forEach((value, i) => sums.push(sums[i] + value));
    const partition = (i: number, j: number, value: number, area: TreemapRect) => {
        if (i >= j - 1) {
            out[i] = area;
            return;
        }
        const valueOffset = sums[i];
        const valueTarget = value / 2 + valueOffset;
        let k = i + 1;
        let hi = j - 1;
        while (k < hi) {
            const mid = (k + hi) >>> 1;
            if (sums[mid] < valueTarget) k = mid + 1;
            else hi = mid;
        }
        if (valueTarget - sums[k - 1] < sums[k] - valueTarget && i + 1 < k) k -= 1;
        const valueLeft = sums[k] - valueOffset;
        const valueRight = value - valueLeft;
        const share = value > 0 ? valueLeft / value : 0.5;
        if (area.width >= area.height) {
            const width = area.width * share;
            partition(i, k, valueLeft, { x: area.x, y: area.y, width, height: area.height });
            partition(k, j, valueRight, { x: area.x + width, y: area.y, width: area.width - width, height: area.height });
        } else {
            const height = area.height * share;
            partition(i, k, valueLeft, { x: area.x, y: area.y, width: area.width, height });
            partition(k, j, valueRight, { x: area.x, y: area.y + height, width: area.width, height: area.height - height });
        }
    };
    if (values.length) partition(0, values.length, sums[values.length], rect);
    return out;
};

export const tile = (layout: TreemapLayout, values: number[], rect: TreemapRect, ratio: number, depth: number): TreemapRect[] => {
    if (values.length === 0) return [];
    const total = sumOf(values);
    const out: TreemapRect[] = new Array(values.length);
    if (layout === 'slice') {
        slice(values, rect, total, out, 0);
        return out;
    }
    if (layout === 'dice') {
        dice(values, rect, total, out, 0);
        return out;
    }
    if (layout === 'slice-dice') {
        if (depth % 2 === 1) slice(values, rect, total, out, 0);
        else dice(values, rect, total, out, 0);
        return out;
    }
    if (layout === 'binary') return binary(values, rect);
    return squarify(values, rect, Math.max(1, ratio));
};

export interface TreemapCell<T = unknown> {
    item: TreemapItem<T>;
    rect: TreemapRect;
    level: number;
    isGroup: boolean;
    header: number;
    posInSet: number;
    setSize: number;
}

export interface CellLayoutOptions {
    layout: TreemapLayout;
    ratio: number;
    display: TreemapDisplay;
    maxDepth: number;
    gap: number;
    groupPadding: number;
    headerHeight: number;
    groupHeader: boolean;
}

const minCell = 1;

const inset = (rect: TreemapRect, amount: number): TreemapRect => {
    const dx = Math.min(amount, rect.width / 2);
    const dy = Math.min(amount, rect.height / 2);
    return { x: rect.x + dx, y: rect.y + dy, width: rect.width - dx * 2, height: rect.height - dy * 2 };
};

const roundRect = (rect: TreemapRect): TreemapRect => {
    const x = Math.round(rect.x * 100) / 100;
    const y = Math.round(rect.y * 100) / 100;
    return { x, y, width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100 };
};

const nestable = <T>(item: TreemapItem<T>) => item.children.length > 0 && item.kind === 'node';

export const computeCells = <T>(viewRoot: TreemapItem<T>, width: number, height: number, options: CellLayoutOptions): TreemapCell<T>[] => {
    const cells: TreemapCell<T>[] = [];
    if (width <= 0 || height <= 0 || viewRoot.value <= 0) return cells;
    const half = Math.max(0, options.gap) / 2;
    const pad = Math.max(0, options.groupPadding);

    const visit = (parent: TreemapItem<T>, area: TreemapRect, level: number) => {
        const children = parent.children;
        const rects = tile(
            options.layout,
            children.map((child) => child.value),
            area,
            options.ratio,
            level,
        );
        const visible: { child: TreemapItem<T>; rect: TreemapRect }[] = [];
        children.forEach((child, i) => {
            const raw = rects[i];
            if (!raw) return;
            const rect = inset(raw, half);
            if (rect.width < minCell || rect.height < minCell) return;
            visible.push({ child, rect });
        });
        visible.forEach(({ child, rect }, i) => {
            const canDescend = nestable(child) && level < options.maxDepth;
            if (options.display === 'leaves') {
                if (canDescend) {
                    visit(child, rect, level + 1);
                    return;
                }
                cells.push({ item: child, rect: roundRect(rect), level, isGroup: false, header: 0, posInSet: i + 1, setSize: visible.length });
                return;
            }
            if (!canDescend) {
                cells.push({ item: child, rect: roundRect(rect), level, isGroup: false, header: 0, posInSet: i + 1, setSize: visible.length });
                return;
            }
            const header = options.groupHeader && rect.height >= options.headerHeight * 2 + pad && rect.width >= 32 ? options.headerHeight : 0;
            const content: TreemapRect = {
                x: rect.x + pad,
                y: rect.y + (header > 0 ? header : pad),
                width: rect.width - pad * 2,
                height: rect.height - (header > 0 ? header : pad) - pad,
            };
            const hasRoom = content.width >= minCell * 4 && content.height >= minCell * 4;
            cells.push({ item: child, rect: roundRect(rect), level, isGroup: hasRoom, header: hasRoom ? header : 0, posInSet: i + 1, setSize: visible.length });
            if (hasRoom) visit(child, content, level + 1);
        });
    };

    visit(viewRoot, { x: 0, y: 0, width, height }, 1);
    return cells;
};

export const placeholderRects = (width: number, height: number, gap: number): TreemapRect[] => {
    if (width <= 0 || height <= 0) return [];
    const values = [34, 21, 13, 10, 8, 6, 5, 3];
    return squarify(values, { x: 0, y: 0, width, height }, goldenRatio).map((rect) => roundRect(inset(rect, gap / 2)));
};
