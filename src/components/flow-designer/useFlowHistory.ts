import { useCallback, useRef, useState } from 'react';
import { FlowValue } from './flow-types';

const historyLimit = 100;

interface FlowHistory {
    canUndo: boolean;
    canRedo: boolean;
    push: (previous: FlowValue) => void;
    undo: (current: FlowValue) => FlowValue | null;
    redo: (current: FlowValue) => FlowValue | null;
    clear: () => void;
}

export function useFlowHistory(): FlowHistory {
    const pastRef = useRef<FlowValue[]>([]);
    const futureRef = useRef<FlowValue[]>([]);
    const [counts, setCounts] = useState({ past: 0, future: 0 });

    const sync = useCallback(() => {
        setCounts({ past: pastRef.current.length, future: futureRef.current.length });
    }, []);

    const push = useCallback(
        (previous: FlowValue) => {
            pastRef.current.push(previous);
            if (pastRef.current.length > historyLimit) pastRef.current.shift();
            futureRef.current = [];
            sync();
        },
        [sync],
    );

    const undo = useCallback(
        (current: FlowValue) => {
            const previous = pastRef.current.pop();
            if (!previous) return null;
            futureRef.current.push(current);
            sync();
            return previous;
        },
        [sync],
    );

    const redo = useCallback(
        (current: FlowValue) => {
            const next = futureRef.current.pop();
            if (!next) return null;
            pastRef.current.push(current);
            sync();
            return next;
        },
        [sync],
    );

    const clear = useCallback(() => {
        pastRef.current = [];
        futureRef.current = [];
        sync();
    }, [sync]);

    return { canUndo: counts.past > 0, canRedo: counts.future > 0, push, undo, redo, clear };
}
