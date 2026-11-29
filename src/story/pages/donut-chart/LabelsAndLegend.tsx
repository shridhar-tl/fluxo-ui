import React from 'react';

import { DonutChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { browserData, cardGridStyle, cardStyle, cardTitleStyle, formatCurrency, budgetData, trafficData } from './donut-chart-story-data';

const code = `<DonutChart data={visits} labelPosition="inside" labelContent="label" legendPosition="bottom" />
<DonutChart data={browsers} innerRadius={0} labelPosition="outside" labelContent="label-percent" showLegend={false} />
<DonutChart data={budget} labelContent="value" legendValue="value" legendPosition="left" formatValue={formatCurrency} />`;

const LabelsAndLegend: React.FC = () => (
    <>
        <ComponentDemo
            title="Inside & Outside Labels, Legend Values"
            description="Inside labels only appear where they fit. Outside labels use leader lines and are spread apart so they never overlap; auto mixes both. The legend can show values or shares and sit on any side."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Inside labels</span>
                    <DonutChart data={trafficData} labelPosition="inside" labelContent="label" legendPosition="bottom" height={240} ariaLabel="Visits by source with inside labels" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Outside labels</span>
                    <DonutChart
                        data={browserData}
                        innerRadius={0}
                        sort="descending"
                        labelPosition="outside"
                        labelContent="label-percent"
                        showLegend={false}
                        height={280}
                        ariaLabel="Browser market share"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Values in the legend</span>
                    <DonutChart
                        data={budgetData}
                        labelContent="value"
                        legendValue="value"
                        legendPosition="left"
                        formatValue={formatCurrency}
                        height={240}
                        ariaLabel="Monthly budget by category"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default LabelsAndLegend;
