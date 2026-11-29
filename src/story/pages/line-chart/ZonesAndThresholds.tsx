import React from 'react';

import { LineChart } from '../../../components';
import type { LineChartReferenceBand, LineChartReferenceLine } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { chartFrameStyle, colorAboveLimit, profitData, profitSeries, revenueData, revenueSeries, temperatureData, temperatureSeries } from './line-chart-story-data';

const formatCelsius = (value: number) => `${value}°C`;
const formatMillions = (value: number) => `$${value}M`;
const temperatureLines: LineChartReferenceLine[] = [
    { value: 25, label: 'Heat', color: 'danger' },
    { value: 0, label: 'Freezing', color: 'info' },
];
const budgetBands: LineChartReferenceBand[] = [{ from: 75, to: 90, label: 'Over budget', color: 'danger' }];

const code = `const series = [{
    key: 'temp',
    label: 'Temperature',
    area: true,
    zones: [
        { until: 0, color: '#0284c7' },
        { until: 25, color: '#15803d' },
        { color: '#dc2626' },
    ],
}];
<LineChart data={weeks} series={series} referenceLines={[{ value: 25, label: 'Heat' }]} />

<LineChart data={months} series={[{ key: 'profit', label: 'Net profit', area: true, zones: [{ until: 0, color: 'danger' }, { color: 'success' }] }]} />

<LineChart data={months} series={series} getPointColor={(info) => (info.value > 75 ? 'danger' : undefined)} markers="always" />`;

const ZonesAndThresholds: React.FC = () => (
    <>
        <ComponentDemo
            title="Zones, Thresholds & Point Colors"
            description="zones color the line and area by value, areas fill to areaBaseline (0 by default) so gains and losses read at a glance, and getPointColor highlights individual markers."
        >
            <div style={stackStyle}>
                <div style={chartFrameStyle}>
                    <LineChart
                        data={temperatureData}
                        series={temperatureSeries}
                        formatTick={formatCelsius}
                        formatValue={formatCelsius}
                        referenceLines={temperatureLines}
                        ariaLabel="Weekly average temperature"
                    />
                </div>
                <div style={chartFrameStyle}>
                    <LineChart data={profitData} series={profitSeries} formatTick={formatMillions} formatValue={formatMillions} markers="always" ariaLabel="Monthly net profit" />
                </div>
                <div style={chartFrameStyle}>
                    <LineChart
                        data={revenueData}
                        series={revenueSeries}
                        getPointColor={colorAboveLimit}
                        markers="always"
                        markerSize={8}
                        referenceBands={budgetBands}
                        ariaLabel="Monthly revenue with points over 75 highlighted"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ZonesAndThresholds;
