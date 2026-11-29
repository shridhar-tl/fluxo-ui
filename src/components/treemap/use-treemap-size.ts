import { useEffect, useState } from 'react';

export interface TreemapSizeState {
    width: number;
    height: number;
}

const emptySize: TreemapSizeState = { width: 0, height: 0 };

export const useTreemapSize = (element: HTMLElement | null): TreemapSizeState => {
    const [size, setSize] = useState<TreemapSizeState>(emptySize);

    useEffect(() => {
        if (!element) return;
        const apply = (width: number, height: number) => {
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
