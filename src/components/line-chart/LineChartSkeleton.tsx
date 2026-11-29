import React, { memo } from 'react';

const skeletonPath = 'M0,70 C10,62 18,40 30,46 C42,52 50,30 62,26 C74,22 82,38 100,18';

const LineChartSkeletonBase: React.FC = () => (
    <div className="eui-line-chart-skeleton" aria-hidden="true">
        <svg className="eui-line-chart-skeleton-svg" viewBox="0 0 100 80" preserveAspectRatio="none" focusable="false">
            <path className="eui-line-chart-skeleton-line" d={skeletonPath} vectorEffect="non-scaling-stroke" />
        </svg>
    </div>
);

const LineChartSkeleton = memo(LineChartSkeletonBase);

export { LineChartSkeleton };
