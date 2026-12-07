import { createContext, createElement, useContext, useState, type ReactElement, type ReactNode } from 'react';

import { Store } from '../types';
import { useStoreState } from './react-hooks';

type Selector<T, R> = (state: T) => R;
type EqualityFn<T> = (a: T, b: T) => boolean;

export type StoreProviderProps<I> = { children?: ReactNode } & (undefined extends I ? { init?: I } : { init: I });

export interface StoreContext<T, I> {
    Provider: (props: StoreProviderProps<I>) => ReactElement;
    useStore: {
        (): T;
        <R>(selector: Selector<T, R>, equalityFn?: EqualityFn<R> | boolean): R;
    };
    useStoreApi: () => Store<T>;
}

export function createStoreContext<T, I = undefined>(factory: (init: I) => Store<T>, name = 'Store'): StoreContext<T, I> {
    const Context = createContext<Store<T> | null>(null);
    Context.displayName = name;

    function Provider({ init, children }: StoreProviderProps<I>): ReactElement {
        const [store] = useState(() => factory(init as I));
        return createElement(Context.Provider, { value: store }, children);
    }

    function useStoreApi(): Store<T> {
        const store = useContext(Context);
        if (!store) {
            throw new Error(`${name} is used outside of its Provider.`);
        }
        return store;
    }

    function useStore(): T;
    function useStore<R>(selector: Selector<T, R>, equalityFn?: EqualityFn<R> | boolean): R;
    function useStore<R>(selector?: Selector<T, R>, equalityFn?: EqualityFn<R> | boolean): T | R {
        return useStoreState(useStoreApi(), selector, equalityFn);
    }

    return { Provider, useStore, useStoreApi };
}
