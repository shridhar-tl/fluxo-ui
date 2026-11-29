import React from 'react';

interface DonutChartCenterProps {
    x: number;
    y: number;
    width: number;
    height: number;
    label: React.ReactNode;
    value: React.ReactNode;
    detail: React.ReactNode;
    custom: React.ReactNode;
}

const isShown = (node: React.ReactNode): boolean => node !== null && node !== undefined && node !== false && node !== '';

const DonutChartCenter: React.FC<DonutChartCenterProps> = ({ x, y, width, height, label, value, detail, custom }) => (
    <div className="eui-donut-chart-center" style={{ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` }} aria-hidden="true">
        {isShown(custom) ? (
            custom
        ) : (
            <>
                {isShown(label) && <span className="eui-donut-chart-center-label">{label}</span>}
                {isShown(value) && <span className="eui-donut-chart-center-value">{value}</span>}
                {isShown(detail) && <span className="eui-donut-chart-center-detail">{detail}</span>}
            </>
        )}
    </div>
);

export { DonutChartCenter };
