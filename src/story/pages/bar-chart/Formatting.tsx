import React from 'react';

import { BarChart } from '../../../components';
import type { BarChartCategoryInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chartFrameStyle, formatCompactCurrency, formatCurrency, salesData, salesSeries } from './bar-chart-story-data';

const renderTooltip = ({ datum, bars, total }: BarChartCategoryInfo) => (
    <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <strong>{datum.label} region</strong>
        {bars.map((bar) => (
            <span key={bar.series.key} style={{ fontSize: '0.6875rem', opacity: 0.85 }}>
                {bar.series.label}: {formatCurrency(bar.value)} ({Math.round((bar.value / total) * 100)}%)
            </span>
        ))}
        <span style={{ fontSize: '0.6875rem' }}>Total {formatCurrency(total)}</span>
    </span>
);

const code = `const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

<BarChart
    data={sales}
    series={[
        { key: 'online', label: 'Online', color: 'primary' },
        { key: 'store', label: 'In store', color: '#0d9488' },
    ]}
    formatValue={(value) => \`$\${compact.format(value)}\`}
    formatTick={(value) => \`$\${compact.format(value)}\`}
    renderTooltip={({ datum, total }) => <strong>{datum.label}: {currency.format(total)}</strong>}
    showValues
/>`;

const Formatting: React.FC = () => (
    <>
        <ComponentDemo
            title="Formatting & Tooltips"
            description="formatTick formats the axis, formatValue formats value labels, tooltips and the screen reader table, and renderTooltip replaces the tooltip content. It receives the hovered category with every bar in it and their total."
        >
            <div style={chartFrameStyle}>
                <BarChart
                    data={salesData}
                    series={salesSeries}
                    formatValue={formatCompactCurrency}
                    formatTick={formatCompactCurrency}
                    renderTooltip={renderTooltip}
                    showValues
                    height={260}
                    ariaLabel="Sales per region by channel"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Formatting;
