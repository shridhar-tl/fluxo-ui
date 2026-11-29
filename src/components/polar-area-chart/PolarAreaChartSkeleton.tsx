import React, { memo } from 'react';

const wedges = ['M50,50 L50,14 A36,36 0 0,1 75.46,24.54 Z', 'M50,50 L71.21,28.79 A30,30 0 0,1 72,59 Z', 'M50,50 L68.5,57.6 A20,20 0 0,1 50,70 Z', 'M50,50 L50,78 A28,28 0 0,1 26,62 Z', 'M50,50 L22.3,61.5 A30,30 0 0,1 27.4,30.6 Z', 'M50,50 L33.8,35.2 A22,22 0 0,1 50,28 Z'];

const PolarAreaChartSkeletonBase: React.FC = () => (
    <div className="eui-polar-area-chart-skeleton" aria-hidden="true">
        <svg className="eui-polar-area-chart-skeleton-svg" viewBox="0 0 100 100" focusable="false">
            {wedges.map((d) => (
                <path key={d} className="eui-polar-area-chart-skeleton-wedge" d={d} />
            ))}
        </svg>
    </div>
);

const PolarAreaChartSkeleton = memo(PolarAreaChartSkeletonBase);

export { PolarAreaChartSkeleton };
