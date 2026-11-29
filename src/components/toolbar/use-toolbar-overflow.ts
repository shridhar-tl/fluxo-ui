import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import type { ToolbarItem, ToolbarOrientation } from './toolbar-types';
import { isOverflowable, itemIdAttribute, sameIds } from './toolbar-utils';

const emptyIds: string[] = [];

const measure = (node: Element, horizontal: boolean): number => {
    const rect = node.getBoundingClientRect();
    return horizontal ? rect.width : rect.height;
};

const availableSpace = (list: HTMLElement, horizontal: boolean): number => {
    const style = getComputedStyle(list);
    if (horizontal) return list.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return list.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
};

const hideOrphanSeparators = (visible: ToolbarItem[], overflowed: Set<string>) => {
    let previousWasSeparator = true;
    visible.forEach((item, index) => {
        if (overflowed.has(item.id) || item.type === 'spacer') return;
        if (item.type === 'separator') {
            const hasFollower = visible.slice(index + 1).some((next) => !overflowed.has(next.id) && next.type !== 'separator' && next.type !== 'spacer');
            if (previousWasSeparator || !hasFollower) overflowed.add(item.id);
            else previousWasSeparator = true;
            return;
        }
        previousWasSeparator = false;
    });
};

export const useToolbarOverflow = (
    listRef: RefObject<HTMLDivElement | null>,
    moreRef: RefObject<HTMLDivElement | null>,
    items: ToolbarItem[] | undefined,
    enabled: boolean,
    orientation: ToolbarOrientation,
): string[] => {
    const [overflowedIds, setOverflowedIds] = useState<string[]>(emptyIds);
    const sizesRef = useRef(new Map<string, number>());
    const moreSizeRef = useRef(0);

    const compute = useCallback(() => {
        const list = listRef.current;
        if (!enabled || !items || !list) {
            setOverflowedIds((current) => (current.length ? emptyIds : current));
            return;
        }
        const horizontal = orientation === 'horizontal';
        const sizes = sizesRef.current;
        list.querySelectorAll<HTMLElement>(`:scope > [${itemIdAttribute}]`).forEach((node) => {
            if (node.classList.contains('eui-toolbar-entry-overflowed')) return;
            const itemId = node.getAttribute(itemIdAttribute);
            if (itemId) sizes.set(itemId, node.classList.contains('eui-toolbar-entry-spacer') ? 0 : measure(node, horizontal));
        });
        if (moreRef.current) moreSizeRef.current = measure(moreRef.current, horizontal);

        const style = getComputedStyle(list);
        const gap = parseFloat(horizontal ? style.columnGap : style.rowGap) || 0;
        const available = availableSpace(list, horizontal);
        const visible = items.filter((item) => !item.hidden);
        const sizeOf = (item: ToolbarItem) => sizes.get(item.id) ?? 0;
        const total = visible.reduce((sum, item) => sum + sizeOf(item), 0) + gap * Math.max(visible.length - 1, 0);

        if (total <= available + 0.5) {
            setOverflowedIds((current) => (current.length ? emptyIds : current));
            return;
        }

        const fallbackMore = visible.reduce((largest, item) => (item.type === 'spacer' || item.type === 'separator' ? largest : Math.max(largest, sizeOf(item))), 0);
        const moreSize = moreSizeRef.current || Math.min(fallbackMore, 48);
        let used = moreSize;
        visible.forEach((item) => {
            if (!isOverflowable(item)) used += sizeOf(item) + gap;
        });

        const overflowed = new Set<string>();
        let full = false;
        visible.forEach((item) => {
            if (!isOverflowable(item)) return;
            const next = used + sizeOf(item) + gap;
            if (!full && next <= available + 0.5) {
                used = next;
                return;
            }
            full = true;
            overflowed.add(item.id);
        });
        hideOrphanSeparators(visible, overflowed);

        const nextIds = visible.filter((item) => overflowed.has(item.id)).map((item) => item.id);
        setOverflowedIds((current) => (sameIds(current, nextIds) ? current : nextIds));
    }, [listRef, moreRef, items, enabled, orientation]);

    const computeRef = useRef(compute);

    useLayoutEffect(() => {
        computeRef.current = compute;
        compute();
    }, [compute]);

    const hasOverflow = overflowedIds.length > 0;

    useLayoutEffect(() => {
        if (hasOverflow) computeRef.current();
    }, [hasOverflow]);

    useEffect(() => {
        const list = listRef.current;
        if (!enabled || !list || typeof ResizeObserver === 'undefined') return;
        let frame = 0;
        const observer = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => computeRef.current());
        });
        observer.observe(list);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [listRef, enabled]);

    return enabled ? overflowedIds : emptyIds;
};
