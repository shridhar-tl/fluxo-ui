import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartReferenceBand, LineChartReferenceLine, LineChartValueLabels } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, formatCurrency, revenueData, revenueSeries, stockData, stockSeries } from './line-chart-story-data';

const labelItems = [
    { value: 'all', label: 'All' },
    { value: 'last', label: 'Last' },
    { value: 'extremes', label: 'Min & max' },
    { value: 'none', label: 'None' },
];

const targets: LineChartReferenceLine[] = [
    { value: 65, label: 'Target', color: 'success' },
    { value: 45, label: 'Floor', color: 'danger', lineStyle: 'dotted' },
];
const normalRange: LineChartReferenceBand[] = [{ from: 50, to: 60, label: 'Normal', color: 'info' }];
const startPrice: LineChartReferenceLine[] = [{ value: 100, label: 'Start', color: 'default' }];

const code = `<LineChart
    data={revenue}
    series={series}
    valueLabels="extremes"
    referenceLines={[{ value: 65, label: 'Target', color: 'success' }]}
    referenceBands={[{ from: 50, to: 60, label: 'Normal', color: 'info' }]}
/>

<LineChart data={prices} series={stocks} endLabels showLegend={false} tooltipMode="nearest" crosshair="xy" />`;

const LabelsAndAnnotations: React.FC = () => {
    const [labels, setLabels] = useState<LineChartValueLabels>('extremes');

    return (
        <>
            <ComponentDemo title="Value Labels, Reference Lines & Bands" description="Label every point, only the last one, or the highest and lowest. Reference lines and bands mark targets and ranges.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Value labels</span>
                        <SelectButton items={labelItems} value={labels} onChange={(event) => setLabels(event.value as LineChartValueLabels)} ariaLabel="Value labels" />
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={revenueData}
                            series={revenueSeries}
                            valueLabels={labels}
                            referenceLines={targets}
                            referenceBands={normalRange}
                            curve="smooth"
                            ariaLabel="Monthly revenue against target"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo
                title="End Labels & Nearest Tooltip"
                description="endLabels names each line at its right end and spreads names so they never collide. tooltipMode='nearest' highlights only the line closest to the pointer and fades the rest."
            >
                <div style={chartFrameStyle}>
                    <LineChart
                        data={stockData}
                        series={stockSeries}
                        endLabels
                        showLegend={false}
                        tooltipMode="nearest"
                        crosshair="xy"
                        formatValue={formatCurrency}
                        referenceLines={startPrice}
                        ariaLabel="Share prices over 60 days"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LabelsAndAnnotations;
