import React from 'react';

import { BarChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import {
    captionStyle,
    chartFrameStyle,
    formatPercent,
    formatWholePercent,
    goalData,
    goalSeries,
    highlightData,
    mixedData,
    patternData,
    patternSeries,
    shareSeries,
    singleSeries,
} from './bar-chart-story-data';

const columnStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', maxWidth: 720 };

const progressCode = `<BarChart
    orientation="horizontal"
    data={tasks}
    series={[{ key: 'progress', label: 'Progress' }]}
    max={100}
    showBarBackground
    barRadius={8}
    barRadiusPosition="both"
    barFill="gradient"
    colorBy="category"
    showValues
    valueLabelPosition="inside-end"
    showGrid={false}
    showValueAxis={false}
    showAxisLine={false}
    formatValue={(value) => \`\${value}%\`}
/>`;

const patternCode = `<BarChart
    mode="stacked"
    data={energy}
    series={[
        { key: 'solar', label: 'Solar', color: '#d97706', pattern: 'dots' },
        { key: 'wind', label: 'Wind', color: '#0284c7', pattern: 'stripes' },
        { key: 'hydro', label: 'Hydro', color: '#0d9488', pattern: 'crosshatch' },
    ]}
    stackGap={2}
    barRadius={6}
    barRadiusPosition="both"
    maxBarSize={56}
    legendPosition="right"
    showValues
    stackLabels="both"
/>`;

const colorCode = `<BarChart
    data={browsers}
    series={[{ key: 'share', label: 'Market share' }]}
    colorBy="category"
    showValues
    formatValue={(value) => \`\${value}%\`}
    gridStyle="dashed"
/>

<BarChart
    data={days}
    series={[{ key: 'value', label: 'Change' }]}
    negativeColor="danger"
    barBorderWidth={2}
    minBarLength={4}
/>`;

const BarStyling: React.FC = () => (
    <>
        <ComponentDemo
            title="Progress bars"
            description="Background tracks, pill-shaped bars, a gradient fill and one palette color per category. Hide the value axis, grid and axis line for a compact look."
        >
            <div style={chartFrameStyle}>
                <BarChart
                    orientation="horizontal"
                    data={goalData}
                    series={goalSeries}
                    max={100}
                    showBarBackground
                    barRadius={8}
                    barRadiusPosition="both"
                    barFill="gradient"
                    colorBy="category"
                    showValues
                    valueLabelPosition="inside-end"
                    showGrid={false}
                    showValueAxis={false}
                    showAxisLine={false}
                    showBaseline={false}
                    categoryLabelWidth={90}
                    barSize={36}
                    formatValue={formatWholePercent}
                    ariaLabel="Project progress per workstream"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={progressCode} language="tsx" />
        </div>
        <ComponentDemo
            title="Patterns, stack gaps and a side legend"
            description="Patterns keep series apart without relying on color. stackGap separates segments, and stackLabels='both' labels every segment as well as the total."
        >
            <div style={chartFrameStyle}>
                <BarChart
                    mode="stacked"
                    data={patternData}
                    series={patternSeries}
                    stackGap={2}
                    barRadius={6}
                    barRadiusPosition="both"
                    maxBarSize={56}
                    legendPosition="right"
                    showValues
                    stackLabels="both"
                    height={300}
                    ariaLabel="Renewable output per year by source"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={patternCode} language="tsx" />
        </div>
        <ComponentDemo
            title="Colors per category, negative colors and borders"
            description="colorBy='category' cycles the palette per category, and a datum color overrides it (Other). negativeColor paints negative bars; minBarLength keeps tiny values visible."
        >
            <div style={columnStyle}>
                <BarChart
                    data={highlightData}
                    series={shareSeries}
                    colorBy="category"
                    showValues
                    formatValue={formatPercent}
                    formatTick={formatWholePercent}
                    gridStyle="dashed"
                    height={240}
                    ariaLabel="Browser market share"
                />
                <div>
                    <BarChart
                        data={mixedData}
                        series={singleSeries}
                        negativeColor="danger"
                        barBorderWidth={2}
                        barFill="gradient"
                        minBarLength={4}
                        gridStyle="dotted"
                        height={220}
                        ariaLabel="Daily change"
                    />
                    <div style={captionStyle}>Wednesday is zero, so it draws no bar. Negative days take the danger color.</div>
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={colorCode} language="tsx" />
        </div>
    </>
);

export default BarStyling;
