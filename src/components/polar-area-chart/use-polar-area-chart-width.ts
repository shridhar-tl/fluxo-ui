import { useEffect, useState } from 'react';

export const usePolarAreaChartWidth = (element: HTMLElement | null, initialWidth = 0): number => {
    const [width, setWidth] = useState(() => Math.max(0, Math.floor(initialWidth)));

    useEffect(() => {
        if (!element) return;
        const apply = (next: number) => {
            const rounded = Math.floor(next);
            setWidth((prev) => (prev === rounded ? prev : rounded));
        };
        if (element.clientWidth > 0) apply(element.clientWidth);
        if (typeof ResizeObserver === 'undefined') {
            const onResize = () => apply(element.clientWidth);
            window.addEventListener('resize', onResize);
            return () => window.removeEventListener('resize', onResize);
        }
        let frame = 0;
        const observer = new ResizeObserver((entries) => {
            const box = entries[0]?.contentRect;
            if (!box || box.width <= 0) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => apply(box.width));
        });
        observer.observe(element);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [element]);

    return width;
};
