import { useEffect, useState } from 'react';

import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

export type ColorMode = 'light' | 'dark';
export type ColorModePreference = ColorMode | 'system';

export interface UseColorModeOptions {
    target?: HTMLElement | null;
}

const darkQuery = '(prefers-color-scheme: dark)';

const getSystemColorMode = (): ColorMode =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(darkQuery).matches ? 'dark' : 'light';

export const useSystemColorMode = (): ColorMode => {
    const [mode, setMode] = useState<ColorMode>(getSystemColorMode);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return;
        }
        const mq = window.matchMedia(darkQuery);
        const handler = (e: MediaQueryListEvent) => setMode(e.matches ? 'dark' : 'light');
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', handler);
            return () => mq.removeEventListener('change', handler);
        }
        mq.addListener(handler);
        return () => mq.removeListener(handler);
    }, []);

    return mode;
};

export const useColorMode = (preference: ColorModePreference = 'system', options: UseColorModeOptions = {}): ColorMode => {
    const systemMode = useSystemColorMode();
    const mode = preference === 'system' ? systemMode : preference;
    const { target } = options;

    useIsomorphicLayoutEffect(() => {
        const element = target === undefined ? document.body : target;
        if (!element) {
            return;
        }
        element.classList.toggle('mode-dark', mode === 'dark');
        element.classList.toggle('mode-light', mode === 'light');
        element.style.colorScheme = mode;
    }, [mode, target]);

    return mode;
};
