import React, { useCallback, useMemo, useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartCategoryInfo, BarChartCategoryReferenceBand, BarChartCategoryReferenceLine, BarChartDatum } from '../../../charts';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle } from '../../demo-styles';
import { chartFrameStyle, formatHours, hoursToCategory, resolutionBuckets, resolutionData, resolutionSeries } from './bar-chart-story-data';

const medianHours = 20;
const q1Hours = 9;
const q3Hours = 52;

const referenceLines: BarChartCategoryReferenceLine[] = [{ at: hoursToCategory(medianHours), label: `Median ${formatHours(medianHours)}`, color: 'danger' }];
const referenceBands: BarChartCategoryReferenceBand[] = [
    { from: hoursToCategory(q1Hours), to: hoursToCategory(q3Hours), label: `IQR ${formatHours(q1Hours)} to ${formatHours(q3Hours)}`, color: 'info' },
];

const formatBucket = (_datum: BarChartDatum, index: number) => `≤ ${formatHours(resolutionBuckets[index].toHours)}`;

const wrapperStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: 720 };

const histogramCode = `const buckets = [{ fromHours: 0, toHours: 4 }, { fromHours: 4, toHours: 8 }, ...];

const toCategory = (hours: number) => {
    const index = buckets.findIndex((bucket) => hours <= bucket.toHours);
    const bucket = buckets[index];
    return index - 0.5 + (hours - bucket.fromHours) / (bucket.toHours - bucket.fromHours);
};

<BarChart
    data={histogram}
    series={[
        { key: 'merged', label: 'Merged', color: 'success', stack: 'prs' },
        { key: 'declined', label: 'Declined', color: 'danger', stack: 'prs' },
    ]}
    mode="stacked"
    barGap={0.04}
    barRadius={2}
    formatCategory={(_datum, index) => \`≤ \${formatHours(buckets[index].toHours)}\`}
    categoryReferenceLines={[{ at: toCategory(20), label: 'Median 20h', color: 'danger' }]}
    categoryReferenceBands={[{ from: toCategory(9), to: toCategory(52), label: 'IQR 9h to 2.2d', color: 'info' }]}
    valueAxisLabel="Pull requests"
    integerTicks
    onCategoryClick={(info) => showPullRequests(buckets[info.datumIndex])}
/>`;

const CategoryReferences: React.FC = () => {
    const [selected, setSelected] = useState<number | null>(null);
    const onCategoryClick = useCallback((info: BarChartCategoryInfo) => setSelected(info.datumIndex), []);
    const readout = useMemo(() => {
        if (selected === null) return 'Click a bar to list the pull requests in that bucket.';
        const bucket = resolutionBuckets[selected];
        return `${bucket.merged + bucket.declined} pull requests resolved in ${formatHours(bucket.fromHours)} to ${formatHours(bucket.toHours)}`;
    }, [selected]);

    return (
        <>
            <ComponentDemo
                title="Histogram markers on the category axis"
                description="categoryReferenceLines and categoryReferenceBands mark positions on the category axis. A position is a category index: whole numbers are category centers, and fractions place the marker inside a category, so a median or a quartile range can sit exactly where it falls within a histogram bucket."
            >
                <div style={wrapperStyle}>
                    <div style={chartFrameStyle}>
                        <BarChart
                            data={resolutionData}
                            series={resolutionSeries}
                            mode="stacked"
                            height={320}
                            barGap={0.04}
                            barRadius={2}
                            formatCategory={formatBucket}
                            categoryReferenceLines={referenceLines}
                            categoryReferenceBands={referenceBands}
                            valueAxisLabel="Pull requests"
                            integerTicks
                            onCategoryClick={onCategoryClick}
                            ariaLabel="Pull request resolution time distribution"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {readout}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={histogramCode} language="tsx" />
            </div>
        </>
    );
};

export default CategoryReferences;
