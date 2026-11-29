import { useCallback, useEffect, useRef } from 'react';
import type { FocusEvent, KeyboardEvent, RefObject } from 'react';

import type { ToolbarOrientation } from './toolbar-types';
import { focusAttribute, getFocusTargets, getNavigationDelta, isTextEntry, slotAttribute, syncTabStops } from './toolbar-utils';

const findTargetIndex = (targets: HTMLElement[], active: Element | null): number => {
    if (!active) return -1;
    const direct = targets.findIndex((target) => target === active);
    if (direct !== -1) return direct;
    return targets.findIndex((target) => target.closest(`[${slotAttribute}]`)?.contains(active) ?? false);
};

export const useToolbarRoving = (rootRef: RefObject<HTMLDivElement | null>, orientation: ToolbarOrientation, loop: boolean) => {
    const activeRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        activeRef.current = syncTabStops(root, activeRef.current);
        const observer = new MutationObserver(() => {
            activeRef.current = syncTabStops(root, activeRef.current);
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] });
        return () => observer.disconnect();
    }, [rootRef]);

    const handleFocus = useCallback(
        (event: FocusEvent<HTMLDivElement>) => {
            const root = rootRef.current;
            const target = event.target as HTMLElement;
            if (!root || !root.contains(target) || !target.hasAttribute(focusAttribute)) return;
            if (activeRef.current === target) return;
            activeRef.current = syncTabStops(root, target);
        },
        [rootRef],
    );

    const handleKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            const root = rootRef.current;
            if (!root || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
            if (!root.contains(event.target as Node) || isTextEntry(event.target)) return;
            const rtl = getComputedStyle(root).direction === 'rtl';
            const delta = getNavigationDelta(event.key, orientation, rtl);
            if (delta === null) return;
            const targets = getFocusTargets(root);
            if (!targets.length) return;
            const currentIndex = findTargetIndex(targets, document.activeElement);
            let nextIndex: number;
            if (delta === 'first') nextIndex = 0;
            else if (delta === 'last') nextIndex = targets.length - 1;
            else if (currentIndex === -1) nextIndex = 0;
            else if (loop) nextIndex = (currentIndex + delta + targets.length) % targets.length;
            else nextIndex = Math.min(Math.max(currentIndex + delta, 0), targets.length - 1);
            event.preventDefault();
            targets[nextIndex].focus();
        },
        [rootRef, orientation, loop],
    );

    return { handleFocus, handleKeyDown };
};
