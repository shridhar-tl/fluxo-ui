import React from 'react';

import { BarChart } from '../../../components';
import type { BarChartReferenceLine } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { benchmarkRate, captionStyle, chartFrameStyle, colorByBenchmark, formatPercent, returnData, returnSeries } from './bar-chart-story-data';

const referenceLines: BarChartReferenceLine[] = [{ value: benchmarkRate, label: `Benchmark ${benchmarkRate}%`, color: 'info' }];

const code = `<BarChart
    orientation="horizontal"
    data={holdings}
    series={[{ key: 'return', label: 'Annual return' }]}
    referenceLines={[{ value: 7, label: 'Benchmark 7%', color: 'info' }]}
    getBarColor={(info) => (info.value < 0 ? 'danger' : info.value >= 7 ? 'success' : 'warning')}
    formatValue={(value) => \`\${value}%\`}
    formatTick={(value) => \`\${value}%\`}
    showValues
/>`;

const HorizontalBars: React.FC = () => (
    <>
        <ComponentDemo title="Horizontal Bars" description="One row per category. The height grows with the number of rows, and each bar is colored against a benchmark line.">
            <div style={chartFrameStyle}>
                <BarChart
                    orientation="horizontal"
                    data={returnData}
                    series={returnSeries}
                    referenceLines={referenceLines}
                    getBarColor={colorByBenchmark}
                    formatValue={formatPercent}
                    formatTick={formatPercent}
                    showValues
                    ariaLabel="Annual return per holding"
                />
                <div style={captionStyle}>Green bars are at or above the benchmark, amber bars are below it and red bars are negative.</div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default HorizontalBars;
