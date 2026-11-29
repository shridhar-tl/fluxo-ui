import { useEffect, useRef, useState } from 'react';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import type { SliceNode } from './donut-chart-data';

interface TweenState {
    rings: SliceNode[][];
    tweening: boolean;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

const sameAngles = (a: SliceNode[][], b: SliceNode[][]): boolean =>
    a.length === b.length && a.every((ring, i) => ring.length === b[i].length && ring.every((node, j) => node.key === b[i][j].key && node.a0 === b[i][j].a0 && node.a1 === b[i][j].a1));

const prefersReducedMotion = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const startFrom = (target: SliceNode[][], previous: SliceNode[][]): SliceNode[][] => {
    const known = new Map<string, SliceNode>();
    previous.forEach((ring) => ring.forEach((node) => known.set(node.key, node)));
    return target.map((ring) =>
        ring.map((node, index) => {
            const before = known.get(node.key);
            if (before) return { ...node, a0: before.a0, a1: before.a1 };
            const anchor = index > 0 ? (known.get(ring[index - 1].key)?.a1 ?? node.a0) : node.a0;
            return { ...node, a0: anchor, a1: anchor };
        }),
    );
};

export const useDonutTween = (rings: SliceNode[][], enabled: boolean, duration: number): TweenState => {
    const [state, setState] = useState<TweenState>({ rings, tweening: false });
    const shownRef = useRef(rings);
    const frameRef = useRef(0);

    useIsomorphicLayoutEffect(() => {
        cancelAnimationFrame(frameRef.current);
        const previous = shownRef.current;
        if (!enabled || duration <= 0 || sameAngles(previous, rings) || prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
            shownRef.current = rings;
            setState((prev) => (prev.rings === rings && !prev.tweening ? prev : { rings, tweening: false }));
            return;
        }
        const from = startFrom(rings, previous);
        const begin = performance.now();
        const step = (now: number) => {
            const t = Math.min(1, (now - begin) / duration);
            const k = easeOut(t);
            const frame = t >= 1 ? rings : rings.map((ring, i) => ring.map((node, j) => ({ ...node, a0: from[i][j].a0 + (node.a0 - from[i][j].a0) * k, a1: from[i][j].a1 + (node.a1 - from[i][j].a1) * k })));
            shownRef.current = frame;
            setState({ rings: frame, tweening: t < 1 });
            if (t < 1) frameRef.current = requestAnimationFrame(step);
        };
        frameRef.current = requestAnimationFrame(step);
    }, [rings, enabled, duration]);

    useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

    return state;
};
