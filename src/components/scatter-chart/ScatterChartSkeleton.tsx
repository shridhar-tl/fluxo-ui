import React, { memo } from 'react';

const skeletonDots: ReadonlyArray<readonly [number, number, number]> = [
    [10, 62, 3],
    [20, 50, 4],
    [28, 58, 2.5],
    [38, 40, 5],
    [48, 46, 3],
    [56, 30, 4],
    [66, 36, 2.5],
    [74, 22, 6],
    [86, 18, 3],
    [92, 28, 4],
];

const ScatterChartSkeletonBase: React.FC = () => (
    <div className="eui-scatter-chart-skeleton" aria-hidden="true">
        <svg className="eui-scatter-chart-skeleton-svg" viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet" focusable="false">
            {skeletonDots.map(([cx, cy, r]) => (
                <circle key={`${cx}-${cy}`} className="eui-scatter-chart-skeleton-dot" cx={cx} cy={cy} r={r} />
            ))}
        </svg>
    </div>
);

const ScatterChartSkeleton = memo(ScatterChartSkeletonBase);

export { ScatterChartSkeleton };
