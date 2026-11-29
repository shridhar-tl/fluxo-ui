import React from 'react';

import { ScatterChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { adSpendSeries, cardGridStyle, cardStyle, cardTitleStyle, phillipsSeries } from './scatter-chart-story-data';

const formatPercent = (value: number) => `${value}%`;
const formatThousands = (value: number) => `$${value}k`;

const code = `<ScatterChart
    series={campaigns}
    trendline="linear"
    xAxisLabel="Ad spend"
    yAxisLabel="Revenue"
    formatX={(value) => \`$\${value}k\`}
/>

<ScatterChart
    series={[{ key: 'curve', label: '2015 – 2024', showLine: true, valueLabels: true, data: years }]}
    xAxisLabel="Unemployment"
    yAxisLabel="Inflation"
/>`;

const TrendsAndLines: React.FC = () => (
    <>
        <ComponentDemo
            title="Trend Lines & Connected Points"
            description="trendline draws a least-squares regression for each series with its R² value, and screen readers hear the slope and intercept. showLine connects the points in the order of the data, and a series can set either option for itself."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Spend vs revenue with trend lines</span>
                    <ScatterChart
                        series={adSpendSeries}
                        trendline="linear"
                        xAxisLabel="Ad spend"
                        yAxisLabel="Revenue"
                        formatX={formatThousands}
                        formatXTick={formatThousands}
                        formatY={formatThousands}
                        formatYTick={formatThousands}
                        ariaLabel="Ad spend against revenue"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Connected scatter over time</span>
                    <ScatterChart
                        series={phillipsSeries}
                        xAxisLabel="Unemployment"
                        yAxisLabel="Inflation"
                        formatX={formatPercent}
                        formatXTick={formatPercent}
                        formatY={formatPercent}
                        formatYTick={formatPercent}
                        yIncludeZero
                        ariaLabel="Unemployment against inflation by year"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Dashed lines with square markers</span>
                    <ScatterChart
                        series={adSpendSeries}
                        showLine
                        lineStyle="dashed"
                        marker="square"
                        markerSize={4}
                        legendPosition="bottom"
                        formatX={formatThousands}
                        formatXTick={formatThousands}
                        ariaLabel="Ad spend against revenue, connected"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default TrendsAndLines;
