import React, { useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartDatum, BarChartReferenceBand, BarChartReferenceLine, BarChartValueLabelPosition } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle } from '../../demo-styles';
import { chartFrameStyle, revenueData, revenueSeries } from './bar-chart-story-data';

const positionItems = [
    { value: 'outside', label: 'Outside' },
    { value: 'inside-end', label: 'Inside end' },
    { value: 'center', label: 'Center' },
    { value: 'inside-start', label: 'Inside start' },
];

const bands: BarChartReferenceBand[] = [
    { from: 40, to: 55, label: 'Normal range', color: 'warning' },
    { from: 70, to: 90, label: 'Stretch goal', color: 'success' },
];

const lines: BarChartReferenceLine[] = [{ value: 60, label: 'Target 60', color: 'primary', dashed: false }];

const formatMonth = (datum: BarChartDatum, index: number) => (index % 3 === 0 ? `${datum.label} · Q${index / 3 + 1}` : datum.label);
const formatLabel = (value: number) => `${value}k`;

const panelStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: 720 };
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem' };

const bandCode = `<BarChart
    data={months}
    series={[{ key: 'revenue', label: 'Revenue' }]}
    referenceBands={[
        { from: 40, to: 55, label: 'Normal range', color: 'warning' },
        { from: 70, to: 90, label: 'Stretch goal', color: 'success' },
    ]}
    referenceLines={[{ value: 60, label: 'Target 60', color: 'primary', dashed: false }]}
    formatCategory={(datum, index) => (index % 3 === 0 ? \`\${datum.label} · Q\${index / 3 + 1}\` : datum.label)}
    formatLabel={(value) => \`\${value}k\`}
    showValues
    valueLabelPosition="inside-end"
    showCategoryGrid
    gridStyle="dashed"
/>`;

const sparkCode = `<BarChart
    data={months}
    series={[{ key: 'revenue', label: 'Revenue' }]}
    height={90}
    showValueAxis={false}
    showCategoryAxis={false}
    showGrid={false}
    showAxisLine={false}
    barGap={0.15}
    barRadius={2}
    reverseCategories
    tooltipMode="bar"
/>`;

const Annotations: React.FC = () => {
    const [position, setPosition] = useState<BarChartValueLabelPosition>('inside-end');
    return (
        <>
            <ComponentDemo
                title="Reference bands, label positions and category formatting"
                description="referenceBands shade value ranges behind the bars. valueLabelPosition places value labels, formatLabel shortens them without changing tooltips, and formatCategory rewrites axis labels."
            >
                <div style={panelStyle}>
                    <div style={fieldStyle}>
                        <span style={rowLabelStyle}>Value label position</span>
                        <SelectButton
                            items={positionItems}
                            value={position}
                            onChange={(event) => setPosition(event.value as BarChartValueLabelPosition)}
                            ariaLabel="Value label position"
                        />
                    </div>
                    <div style={chartFrameStyle}>
                        <BarChart
                            data={revenueData}
                            series={revenueSeries}
                            referenceBands={bands}
                            referenceLines={lines}
                            formatCategory={formatMonth}
                            formatLabel={formatLabel}
                            showValues
                            valueLabelPosition={position}
                            showCategoryGrid
                            gridStyle="dashed"
                            height={300}
                            ariaLabel="Monthly revenue against target ranges"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={bandCode} language="tsx" />
            </div>
            <ComponentDemo
                title="Minimal spark bars"
                description="Hide both axes, the grid and the axis line for an inline spark-bar chart. reverseCategories draws the newest month first; arrow keys follow the visual order."
            >
                <div style={{ width: '100%', maxWidth: 360 }}>
                    <BarChart
                        data={revenueData}
                        series={revenueSeries}
                        height={90}
                        showValueAxis={false}
                        showCategoryAxis={false}
                        showGrid={false}
                        showAxisLine={false}
                        barGap={0.15}
                        barRadius={2}
                        reverseCategories
                        tooltipMode="bar"
                        ariaLabel="Monthly revenue, newest first"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={sparkCode} language="tsx" />
            </div>
        </>
    );
};

export default Annotations;
