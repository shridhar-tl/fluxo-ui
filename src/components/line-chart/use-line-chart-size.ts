import { useEffect, useState } from 'react';

export interface LineChartSize {
    width: number;
    height: number;
}

export const useLineChartSize = (element: HTMLElement | null, initialWidth = 0): LineChartSize => {
    const [size, setSize] = useState<LineChartSize>(() => ({ width: Math.max(0, Math.floor(initialWidth)), height: 0 }));

    useEffect(() => {
        if (!element) return;
        const apply = (width: number, height: number) => {
            if (width <= 0) return;
            const next = { width: Math.floor(width), height: Math.floor(height) };
            setSize((prev) => (prev.width === next.width && prev.height === next.height ? prev : next));
        };
        apply(element.clientWidth, element.clientHeight);
        if (typeof ResizeObserver === 'undefined') {
            const onResize = () => apply(element.clientWidth, element.clientHeight);
            window.addEventListener('resize', onResize);
            return () => window.removeEventListener('resize', onResize);
        }
        let frame = 0;
        const observer = new ResizeObserver((entries) => {
            const box = entries[0]?.contentRect;
            if (!box) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => apply(box.width, box.height));
        });
        observer.observe(element);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [element]);

    return size;
};
