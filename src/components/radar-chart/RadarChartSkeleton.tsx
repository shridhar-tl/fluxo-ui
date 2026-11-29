import React, { memo } from 'react';

const skeletonShape = 'M50,12 L86,38 L72,82 L28,82 L14,38 Z';
const skeletonInner = 'M50,30 L70,44 L62,68 L38,68 L30,44 Z';

const RadarChartSkeletonBase: React.FC = () => (
    <div className="eui-radar-chart-skeleton" aria-hidden="true">
        <svg className="eui-radar-chart-skeleton-svg" viewBox="0 0 100 94" focusable="false">
            <path className="eui-radar-chart-skeleton-line" d={skeletonShape} />
            <path className="eui-radar-chart-skeleton-line" d={skeletonInner} />
        </svg>
    </div>
);

const RadarChartSkeleton = memo(RadarChartSkeletonBase);

export { RadarChartSkeleton };
