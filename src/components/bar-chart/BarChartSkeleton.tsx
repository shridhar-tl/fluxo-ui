import React, { memo } from 'react';

import type { BarChartOrientation } from './bar-chart-types';

const skeletonSizes = [0.55, 0.8, 0.4, 0.95, 0.65, 0.75, 0.5];

const BarChartSkeletonBase: React.FC<{ orientation: BarChartOrientation }> = ({ orientation }) => (
    <div className={`eui-bar-chart-skeleton eui-bar-chart-skeleton-${orientation}`} aria-hidden="true">
        {skeletonSizes.map((size, index) => (
            <span
                key={index}
                className="eui-bar-chart-skeleton-bar"
                style={orientation === 'vertical' ? { height: `${size * 100}%` } : { width: `${size * 100}%` }}
            />
        ))}
    </div>
);

const BarChartSkeleton = memo(BarChartSkeletonBase);

export { BarChartSkeleton };
