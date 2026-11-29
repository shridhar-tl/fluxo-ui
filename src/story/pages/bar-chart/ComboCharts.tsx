import React from 'react';

import { BarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { captionStyle, chartFrameStyle, comboData, comboSeries, formatWholePercent, trafficData, trafficSeries } from './bar-chart-story-data';

const comboCode = `<BarChart
    data={months}
    series={[
        { key: 'revenue', label: 'Revenue', color: 'primary' },
        { key: 'cost', label: 'Cost', color: '#94a3b8' },
        { key: 'margin', label: 'Margin', type: 'line', axis: 'secondary', curve: 'smooth', color: '#d97706' },
    ]}
    valueAxisLabel="k$"
    secondaryAxisLabel="Margin"
    formatSecondaryTick={(value) => \`\${value}%\`}
    secondaryMin={0}
    tooltipSort="descending"
/>`;

const lineCode = `<BarChart
    data={week}
    series={[
        { key: 'visits', label: 'Visits', color: 'info' },
        { key: 'target', label: 'Target', type: 'line', curve: 'step', dashed: true, marker: 'none', color: 'danger' },
        { key: 'trend', label: 'Trend', type: 'line', curve: 'smooth', area: true, marker: 'diamond', connectNulls: true },
    ]}
    tooltipMode="bar"
    maxBarSize={36}
/>`;

const ComboCharts: React.FC = () => (
    <>
        <ComponentDemo
            title="Bars with a line on a secondary axis"
            description="Set type: 'line' on a series to draw it over the bars. axis: 'secondary' gives it its own scale on the right, with its own title, bounds and tick format."
        >
            <div style={chartFrameStyle}>
                <BarChart
                    data={comboData}
                    series={comboSeries}
                    valueAxisLabel="k$"
                    secondaryAxisLabel="Margin"
                    formatSecondaryTick={formatWholePercent}
                    secondaryMin={0}
                    tooltipSort="descending"
                    height={300}
                    ariaLabel="Revenue and cost per month with margin"
                />
                <div style={captionStyle}>Hover a legend entry to highlight its series; click it to hide the series.</div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={comboCode} language="tsx" />
        </div>
        <ComponentDemo
            title="Line styles"
            description="Lines can be linear, smooth or stepped, dashed, filled as an area and drawn with circle, square, diamond, triangle or no markers. connectNulls bridges missing values; without it the line breaks."
        >
            <div style={chartFrameStyle}>
                <BarChart data={trafficData} series={trafficSeries} tooltipMode="bar" maxBarSize={36} height={280} ariaLabel="Daily visits with target and trend" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={lineCode} language="tsx" />
        </div>
    </>
);

export default ComboCharts;
