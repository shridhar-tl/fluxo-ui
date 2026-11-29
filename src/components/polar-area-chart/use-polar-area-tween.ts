import { useEffect, useRef, useState } from 'react';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import type { WedgeNode } from './polar-area-chart-data';

interface TweenState {
    nodes: WedgeNode[];
    tweening: boolean;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

const same = (a: WedgeNode[], b: WedgeNode[]): boolean =>
    a.length === b.length && a.every((node, i) => node.key === b[i].key && node.a0 === b[i].a0 && node.a1 === b[i].a1 && node.t0 === b[i].t0 && node.t1 === b[i].t1);

const prefersReducedMotion = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const startFrom = (target: WedgeNode[], previous: WedgeNode[]): WedgeNode[] => {
    const known = new Map<string, WedgeNode>();
    previous.forEach((node) => known.set(node.key, node));
    return target.map((node) => {
        const before = known.get(node.key);
        if (before) return { ...node, a0: before.a0, a1: before.a1, t0: before.t0, t1: before.t1 };
        return { ...node, t1: node.t0 };
    });
};

export const usePolarAreaTween = (nodes: WedgeNode[], enabled: boolean, duration: number): TweenState => {
    const [state, setState] = useState<TweenState>({ nodes, tweening: false });
    const shownRef = useRef(nodes);
    const frameRef = useRef(0);

    useIsomorphicLayoutEffect(() => {
        cancelAnimationFrame(frameRef.current);
        const previous = shownRef.current;
        if (!enabled || duration <= 0 || !previous.length || same(previous, nodes) || prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
            shownRef.current = nodes;
            setState((prev) => (prev.nodes === nodes && !prev.tweening ? prev : { nodes, tweening: false }));
            return;
        }
        const from = startFrom(nodes, previous);
        const begin = performance.now();
        const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
        const step = (now: number) => {
            const t = Math.min(1, (now - begin) / duration);
            const k = easeOut(t);
            const frame =
                t >= 1
                    ? nodes
                    : nodes.map((node, i) => ({ ...node, a0: lerp(from[i].a0, node.a0, k), a1: lerp(from[i].a1, node.a1, k), t0: lerp(from[i].t0, node.t0, k), t1: lerp(from[i].t1, node.t1, k) }));
            shownRef.current = frame;
            setState({ nodes: frame, tweening: t < 1 });
            if (t < 1) frameRef.current = requestAnimationFrame(step);
        };
        frameRef.current = requestAnimationFrame(step);
    }, [nodes, enabled, duration]);

    useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

    return state;
};
