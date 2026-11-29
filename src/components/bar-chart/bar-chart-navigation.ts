import type { BarShape } from './bar-chart-layout';

export type BarNavigationKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

const navigationKeys = new Set<string>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

export const isNavigationKey = (key: string): key is BarNavigationKey => navigationKeys.has(key);

const moveCategory = (bars: BarShape[], current: number, direction: 1 | -1): number => {
    const from = bars[current];
    let i = current + direction;
    while (i >= 0 && i < bars.length && bars[i].datumIndex === from.datumIndex) i += direction;
    if (i < 0 || i >= bars.length) return current;
    const target = bars[i].datumIndex;
    let first = i;
    while (first - 1 >= 0 && bars[first - 1].datumIndex === target) first--;
    for (let j = first; j < bars.length && bars[j].datumIndex === target; j++) {
        if (bars[j].seriesKey === from.seriesKey) return j;
    }
    return first;
};

const moveSeries = (bars: BarShape[], current: number, direction: 1 | -1): number => {
    const next = current + direction;
    return next >= 0 && next < bars.length && bars[next].datumIndex === bars[current].datumIndex ? next : current;
};

export const nextBarIndex = (bars: BarShape[], current: number | null, key: BarNavigationKey, vertical: boolean): number | null => {
    if (!bars.length) return null;
    if (key === 'Home') return 0;
    if (key === 'End') return bars.length - 1;
    if (current === null || current >= bars.length) return 0;
    if (vertical) {
        if (key === 'ArrowRight') return moveCategory(bars, current, 1);
        if (key === 'ArrowLeft') return moveCategory(bars, current, -1);
        return moveSeries(bars, current, key === 'ArrowUp' ? 1 : -1);
    }
    if (key === 'ArrowDown') return moveCategory(bars, current, 1);
    if (key === 'ArrowUp') return moveCategory(bars, current, -1);
    return moveSeries(bars, current, key === 'ArrowRight' ? 1 : -1);
};

export const nextCategoryIndex = (count: number, current: number | null, key: BarNavigationKey, vertical: boolean): number | null => {
    if (!count) return null;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    if (current === null || current >= count) return 0;
    const forward = vertical ? 'ArrowRight' : 'ArrowDown';
    const backward = vertical ? 'ArrowLeft' : 'ArrowUp';
    if (key === forward) return Math.min(count - 1, current + 1);
    if (key === backward) return Math.max(0, current - 1);
    return current;
};
