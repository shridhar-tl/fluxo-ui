//src\store\factory\react-hooks.ts
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ListState, ModelFactory, ModelStore, Store } from '../types';

type Selector<T, R> = (state: T) => R;
type EqualityFn<T> = (a: T, b: T) => boolean;

const shallowEqual = <T>(a: T, b: T): boolean => {
    if (Object.is(a, b)) return true;

    if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
        return false;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
        if (!Object.prototype.hasOwnProperty.call(b, key) || !Object.is((a as any)[key], (b as any)[key])) {
            return false;
        }
    }

    return true;
};

const strictEqual = <T>(a: T, b: T): boolean => Object.is(a, b);

const storeVersions = new WeakMap<object, { value: number }>();

const getStoreVersion = <T>(store: Store<T>): { value: number } => {
    let version = storeVersions.get(store);
    if (!version) {
        const counter = { value: 0 };
        store.on('change', () => {
            counter.value += 1;
        });
        storeVersions.set(store, counter);
        version = counter;
    }
    return version;
};

const stateCache = new WeakMap<object, { version: number; state: unknown }>();

const getCachedState = <T>(store: Store<T>): T => {
    const version = getStoreVersion(store).value;
    const cached = stateCache.get(store);
    if (cached && cached.version === version) {
        return cached.state as T;
    }
    const state = store.getState();
    stateCache.set(store, { version, state });
    return state;
};

const toEqualityFn = <R>(equalityFn?: EqualityFn<R> | boolean): EqualityFn<R> =>
    equalityFn === true ? shallowEqual : typeof equalityFn === 'function' ? equalityFn : strictEqual;

interface LastSelection<R> {
    hasValue: boolean;
    value: R | undefined;
}

const createLastSelection = <R>(): LastSelection<R> => ({ hasValue: false, value: undefined });

function createSelectionSnapshot<T, R>(
    store: Store<T>,
    selector: Selector<T, R> | undefined,
    isEqual: EqualityFn<T | R>,
    lastSelection: LastSelection<T | R>
): () => T | R {
    let memo: { state: T; selection: T | R } | undefined;

    return () => {
        const state = getCachedState(store);
        if (memo && Object.is(state, memo.state)) {
            return memo.selection;
        }

        const next = selector ? selector(state) : state;
        const selection = lastSelection.hasValue && isEqual(lastSelection.value as T | R, next) ? (lastSelection.value as T | R) : next;
        memo = { state, selection };
        lastSelection.hasValue = true;
        lastSelection.value = selection;

        return selection;
    };
}

export function useStoreState<T, R>(store: Store<T>, selector?: Selector<T, R>, equalityFn?: EqualityFn<R> | boolean): T | R {
    const [lastSelection] = useState(createLastSelection<T | R>);
    const isEqual = toEqualityFn(equalityFn) as EqualityFn<T | R>;

    const subscribe = useCallback((onChange: () => void) => store.on('change', onChange), [store]);
    const getSelection = useMemo(() => createSelectionSnapshot(store, selector, isEqual, lastSelection), [store, selector, isEqual, lastSelection]);

    return useSyncExternalStore(subscribe, getSelection, getSelection);
}

export function createHook<T, S = T>(store: Store<T>) {
    function hook(): S;
    function hook<R>(selector: Selector<S, R>, equalityFn?: EqualityFn<R> | boolean): R;
    function hook<R>(selector?: Selector<S, R>, equalityFn?: EqualityFn<R> | boolean): S | R {
        return useStoreState(store as unknown as Store<S>, selector as any, equalityFn);
    }
    return hook;
}

type ModelStoreState<T> = T & {
    id: any;
    isStale: boolean;
    isLoading: boolean;
    isSaving: boolean;
    isDeleting: boolean;
};

function useModelStore<T>(modelStore: ModelStore<T>): ModelStoreState<T>;
function useModelStore<T, R>(modelStore: ModelStore<T>, selector: Selector<ModelStoreState<T>, R>): R;
function useModelStore<T, R>(modelStore: ModelStore<T>, selector: Selector<ModelStoreState<T>, R>, shallowCompare?: boolean): R;
function useModelStore<T, R>(
    modelStore: ModelStore<T>,
    selector?: Selector<ModelStoreState<T>, R>,
    shallowCompare?: boolean
): ModelStoreState<T> | R {
    const getExtendedState = useCallback(
        (): ModelStoreState<T> => ({
            ...modelStore.getState(),
            id: modelStore.id,
            isStale: modelStore.isStale,
            isLoading: modelStore.isLoading,
            isSaving: modelStore.isSaving,
            isDeleting: modelStore.isDeleting,
        }),
        [modelStore]
    );

    const [state, setState] = useState(() => {
        const extendedState = getExtendedState();
        return selector ? selector(extendedState) : extendedState;
    });

    const selectorRef = useRef(selector);
    const equalityRef = useRef(shallowCompare ? shallowEqual : strictEqual);
    const stateRef = useRef(state);
    const forceUpdateRef = useRef(0);

    selectorRef.current = selector;

    useEffect(() => {
        const updateState = () => {
            const extendedState = getExtendedState();
            const newSelectedState = selectorRef.current ? selectorRef.current(extendedState) : extendedState;

            if (!equalityRef.current(stateRef.current as any, newSelectedState as any)) {
                stateRef.current = newSelectedState as any;
                setState(newSelectedState as any);
            }
        };

        const unsubscribe = modelStore.on('change', updateState);

        const interval = setInterval(() => {
            forceUpdateRef.current += 1;
            updateState();
        }, 100);

        return () => {
            unsubscribe();
            clearInterval(interval);
        };
    }, [modelStore, getExtendedState]);

    return state;
}

export function createItemHook<T>(modelStore: ModelStore<T>) {
    return function <R>(selector?: Selector<ModelStoreState<T>, R>, shallowCompare?: boolean): ModelStoreState<T> | R {
        return useModelStore(modelStore, selector as any, shallowCompare);
    };
}

function useListStore<T, R>(factory: ModelFactory<T>, selector?: Selector<ListState<T>, R>, shallowCompare?: boolean): ListState<T> | R {
    const [state, setState] = useState(() => {
        const listState = factory.list();
        return selector ? selector(listState) : listState;
    });

    const selectorRef = useRef(selector);
    const equalityRef = useRef(shallowCompare ? shallowEqual : strictEqual);
    const stateRef = useRef(state);
    const forceUpdateRef = useRef(0);

    selectorRef.current = selector;

    useEffect(() => {
        const updateState = () => {
            const listState = factory.list();
            const newSelectedState = selectorRef.current ? selectorRef.current(listState) : listState;

            if (!equalityRef.current(stateRef.current as any, newSelectedState as any)) {
                stateRef.current = newSelectedState as any;
                setState(newSelectedState as any);
            }
        };

        const interval = setInterval(() => {
            forceUpdateRef.current += 1;
            updateState();
        }, 100);

        updateState();

        return () => clearInterval(interval);
    }, [factory]);

    return state;
}

export function createListHook<T>(factory: ModelFactory<T>) {
    return function <R>(selector?: Selector<ListState<T>, R>, shallowCompare?: boolean): ListState<T> | R {
        return useListStore(factory, selector as any, shallowCompare);
    };
}

export function createModelHook<T>(factory: ModelFactory<T>) {
    return function <R>(id: any, selector?: Selector<ModelStoreState<T>, R>, shallowCompare?: boolean): ModelStoreState<T> | R {
        const store = factory.get(id);
        if (!store) {
            throw new Error(`Store with id ${id} not found`);
        }
        return useModelStore(store, selector as any, shallowCompare);
    };
}

export function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}
