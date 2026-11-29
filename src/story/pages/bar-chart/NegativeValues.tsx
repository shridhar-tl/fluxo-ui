import React from 'react';

import { BarChart } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { captionStyle, cashFlowData, cashFlowSeries, colorBySign, profitData, profitSeries } from './bar-chart-story-data';

const code = `<BarChart
    data={profit}
    series={[{ key: 'profit', label: 'Net profit' }]}
    getBarColor={(info) => (info.value < 0 ? 'danger' : 'success')}
    showValues
/>

<BarChart
    mode="stacked"
    data={cashFlow}
    series={[
        { key: 'inflow', label: 'Inflow', color: 'success' },
        { key: 'outflow', label: 'Outflow', color: 'danger' },
    ]}
/>`;

const NegativeValues: React.FC = () => (
    <>
        <ComponentDemo title="Negative Values" description="Bars grow up or down from a zero baseline. In stacked mode positive and negative values stack separately.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', width: '100%' }}>
                <Card title="Net profit" padding="sm">
                    <BarChart data={profitData} series={profitSeries} getBarColor={colorBySign} showValues height={220} ariaLabel="Net profit per month" />
                    <div style={captionStyle}>Colored by sign with getBarColor.</div>
                </Card>
                <Card title="Cash flow" padding="sm">
                    <BarChart mode="stacked" data={cashFlowData} series={cashFlowSeries} height={220} ariaLabel="Cash flow per month" />
                    <div style={captionStyle}>Inflows stack up from zero, outflows stack down from zero.</div>
                </Card>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default NegativeValues;
