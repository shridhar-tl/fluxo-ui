import React, { useEffect, useRef, useState } from 'react';

import type { ChartComponentProps, TitleAlign } from '../report-definition-types';
import { defaultChartHeight, maxChartHeight, minChartHeight } from './charts/chart-common';

interface ChartFrameProps {
    p: ChartComponentProps;
    title: string;
    subtitle: string;
    style: React.CSSProperties;
    children: (height: number) => React.ReactNode;
}

const alignMap: Record<TitleAlign, React.CSSProperties['textAlign']> = {
    start: 'left',
    center: 'center',
    end: 'right',
};

function clampHeight(value: number): number {
    return Math.round(Math.max(minChartHeight, Math.min(maxChartHeight, value)));
}

export const ChartFrame: React.FC<ChartFrameProps> = ({ p, title, subtitle, style, children }) => {
    const bodyRef = useRef<HTMLDivElement>(null);
    const fixedHeight = clampHeight(typeof p.height === 'number' && p.height > 0 ? p.height : defaultChartHeight);
    const ratio = typeof p.aspectRatio === 'number' && p.aspectRatio > 0 ? p.aspectRatio : undefined;
    const [ratioHeight, setRatioHeight] = useState<number | null>(null);

    useEffect(() => {
        const el = bodyRef.current;
        if (!ratio || !el) {
            setRatioHeight(null);
            return;
        }
        const measure = () => {
            const width = el.getBoundingClientRect().width;
            if (width > 0) setRatioHeight(clampHeight(width / ratio));
        };
        measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [ratio]);

    const height = ratio && ratioHeight !== null ? ratioHeight : fixedHeight;
    const textAlign = alignMap[p.titleAlign ?? 'start'];

    return (
        <figure className="eui-rv-chart" style={style}>
            {(title || subtitle) && (
                <figcaption className="eui-rv-chart-header" style={{ textAlign }}>
                    {title && (
                        <span
                            className="eui-rv-chart-title"
                            style={{ color: p.titleColor || undefined, fontSize: p.titleFontSize ? `${p.titleFontSize}px` : undefined }}
                        >
                            {title}
                        </span>
                    )}
                    {subtitle && <span className="eui-rv-chart-subtitle">{subtitle}</span>}
                </figcaption>
            )}
            <div ref={bodyRef} className="eui-rv-chart-body">
                {children(height)}
            </div>
        </figure>
    );
};
