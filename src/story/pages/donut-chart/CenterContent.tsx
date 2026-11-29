import React, { useCallback } from 'react';

import { DonutChart } from '../../../components';
import type { DonutChartSliceInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { budgetData, cardGridStyle, cardStyle, cardTitleStyle, formatCurrency, storageData, trafficData } from './donut-chart-story-data';

const kpiValueStyle: React.CSSProperties = { color: 'var(--eui-text)', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 };
const kpiCaptionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.75rem' };
const kpiStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.125rem' };

const formatGigabytes = (value: number) => `${value} GB`;

const code = `<DonutChart data={visits} centerContent="total" centerLabel="Visits" />

<DonutChart
    data={budget}
    renderCenter={(active, total) => (
        <div>
            <strong>{formatCurrency(active ? active.value : total)}</strong>
            <span>{active ? active.datum.label : 'Monthly spend'}</span>
        </div>
    )}
/>`;

const CenterContent: React.FC = () => {
    const renderBudgetCenter = useCallback(
        (active: DonutChartSliceInfo | null, total: number) => (
            <div style={kpiStyle}>
                <span style={kpiValueStyle}>{formatCurrency(active ? active.value : total)}</span>
                <span style={kpiCaptionStyle}>{active ? active.datum.label : 'Monthly spend'}</span>
            </div>
        ),
        [],
    );

    return (
        <>
            <ComponentDemo
                title="Totals, Active Slice & Custom Center"
                description="By default the hole shows the total and switches to the hovered or focused slice. centerContent fixes it to the total or hides it, and renderCenter draws anything you like."
            >
                <div style={cardGridStyle}>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>Active slice (default)</span>
                        <DonutChart data={trafficData} labelPosition="none" legendPosition="bottom" legendValue="none" height={220} ariaLabel="Visits by source" />
                    </div>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>Fixed total</span>
                        <DonutChart
                            data={trafficData}
                            centerContent="total"
                            centerLabel="Visits"
                            labelPosition="none"
                            legendPosition="bottom"
                            legendValue="none"
                            height={220}
                            ariaLabel="Visits by source"
                        />
                    </div>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>Custom center</span>
                        <DonutChart
                            data={budgetData}
                            renderCenter={renderBudgetCenter}
                            formatValue={formatCurrency}
                            innerRadius={0.7}
                            labelPosition="none"
                            legendPosition="bottom"
                            legendValue="none"
                            height={220}
                            ariaLabel="Monthly budget"
                        />
                    </div>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>Progress ring</span>
                        <DonutChart
                            data={storageData}
                            innerRadius={0.8}
                            padAngle={0}
                            centerContent="total"
                            centerLabel="Storage used"
                            centerValue="68 GB"
                            labelPosition="none"
                            showLegend={false}
                            hoverOffset={0}
                            dimOnHover={false}
                            height={220}
                            formatValue={formatGigabytes}
                            ariaLabel="Storage: 68 of 100 gigabytes used"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default CenterContent;
