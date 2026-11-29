import type { TreemapRect } from './treemap-types';

export type TreemapDirection = 'left' | 'right' | 'up' | 'down';

export interface NavigableCell {
    key: string;
    rect: TreemapRect;
    level: number;
}

const directionKeys: Record<string, TreemapDirection> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
};

export const arrowDirection = (key: string, rtl: boolean): TreemapDirection | null => {
    const direction = directionKeys[key];
    if (!direction || !rtl) return direction ?? null;
    if (direction === 'left') return 'right';
    if (direction === 'right') return 'left';
    return direction;
};

const span = (rect: TreemapRect, horizontal: boolean) =>
    horizontal ? { start: rect.x, end: rect.x + rect.width, cross0: rect.y, cross1: rect.y + rect.height } : { start: rect.y, end: rect.y + rect.height, cross0: rect.x, cross1: rect.x + rect.width };

export const findNeighbor = <C extends NavigableCell>(cells: C[], current: C, direction: TreemapDirection): C | null => {
    const horizontal = direction === 'left' || direction === 'right';
    const forward = direction === 'right' || direction === 'down';
    const from = span(current.rect, horizontal);
    const fromCenter = (from.start + from.end) / 2;
    const fromCross = (from.cross0 + from.cross1) / 2;
    let best: C | null = null;
    let bestScore = Infinity;
    cells.forEach((cell) => {
        if (cell.key === current.key || cell.level !== current.level) return;
        const to = span(cell.rect, horizontal);
        const toCenter = (to.start + to.end) / 2;
        if (forward ? toCenter <= fromCenter + 0.5 : toCenter >= fromCenter - 0.5) return;
        const primary = Math.max(0, forward ? to.start - from.end : from.start - to.end);
        const overlap = Math.min(from.cross1, to.cross1) - Math.max(from.cross0, to.cross0);
        const crossCenter = (to.cross0 + to.cross1) / 2;
        const orthogonal = overlap > 0 ? 0 : Math.abs(crossCenter - fromCross);
        const score = primary + orthogonal * 2 + Math.abs(crossCenter - fromCross) * 0.1;
        if (score < bestScore) {
            bestScore = score;
            best = cell;
        }
    });
    return best;
};
