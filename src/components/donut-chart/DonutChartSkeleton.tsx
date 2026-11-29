import React, { memo } from 'react';

interface DonutChartSkeletonProps {
    innerRadius: number;
}

const DonutChartSkeletonBase: React.FC<DonutChartSkeletonProps> = ({ innerRadius }) => {
    const inner = Math.max(0, Math.min(0.95, innerRadius)) * 40;
    const radius = (40 + inner) / 2;
    return (
        <div className="eui-donut-chart-skeleton" aria-hidden="true">
            <svg className="eui-donut-chart-skeleton-svg" viewBox="0 0 100 100" focusable="false">
                <circle className="eui-donut-chart-skeleton-ring" cx={50} cy={50} r={radius} strokeWidth={Math.max(2, 40 - inner)} />
            </svg>
        </div>
    );
};

const DonutChartSkeleton = memo(DonutChartSkeletonBase);

export { DonutChartSkeleton };
