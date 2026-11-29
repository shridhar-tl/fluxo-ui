import React from 'react';

import { DonutChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { budgetData, cardGridStyle, cardStyle, cardTitleStyle, formatCurrency, storageData, trafficData } from './donut-chart-story-data';

const code = `<DonutChart data={data} innerRadius={0} />
<DonutChart data={data} innerRadius={0.82} padAngle={3} cornerRadius={8} />
<DonutChart data={data} startAngle={-90} endAngle={90} cornerRadius={6} />
<DonutChart data={data} startAngle={-135} endAngle={135} innerRadius={0.75} />`;

const ShapesAndAngles: React.FC = () => (
    <>
        <ComponentDemo
            title="Pie, Thin Ring, Semicircle & Gauge"
            description="innerRadius sets the hole size (0 is a pie), padAngle and cornerRadius shape the slices, and startAngle / endAngle draw partial rings that are scaled to fill the space."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Pie</span>
                    <DonutChart data={trafficData} innerRadius={0} height={220} legendPosition="bottom" legendValue="none" ariaLabel="Visits by source, pie" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Thin rounded ring</span>
                    <DonutChart
                        data={budgetData}
                        innerRadius={0.82}
                        padAngle={3}
                        cornerRadius={8}
                        labelPosition="none"
                        height={220}
                        legendPosition="bottom"
                        legendValue="none"
                        formatValue={formatCurrency}
                        ariaLabel="Monthly budget"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Semicircle</span>
                    <DonutChart
                        data={trafficData}
                        startAngle={-90}
                        endAngle={90}
                        cornerRadius={6}
                        padAngle={2}
                        height={180}
                        legendPosition="bottom"
                        legendValue="none"
                        ariaLabel="Visits by source, semicircle"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Gauge</span>
                    <DonutChart
                        data={storageData}
                        startAngle={-135}
                        endAngle={135}
                        innerRadius={0.75}
                        padAngle={0}
                        cornerRadius={10}
                        labelPosition="none"
                        centerContent="total"
                        centerLabel="Used"
                        centerValue="68%"
                        showLegend={false}
                        showTooltip={false}
                        hoverOffset={0}
                        height={200}
                        ariaLabel="Storage used: 68 of 100 gigabytes"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ShapesAndAngles;
