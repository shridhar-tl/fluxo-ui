import React from 'react';

import { PolarAreaChart } from '../../../components';
import type { PolarAreaChartDatum, PolarAreaChartWedgeInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle } from './polar-area-chart-story-data';

const revenueData: PolarAreaChartDatum[] = [
    { key: 'nord', label: 'Nord', value: 1284000 },
    { key: 'ost', label: 'Ost', value: 942500 },
    { key: 'sued', label: 'Süd', value: 1630250 },
    { key: 'west', label: 'West', value: 1105750 },
    { key: 'mitte', label: 'Mitte', value: 715400 },
];

const ticketData: PolarAreaChartDatum[] = [
    { key: 'billing', label: 'Billing', value: 184, description: 'Invoices, refunds and payment methods' },
    { key: 'login', label: 'Login', value: 126, description: 'Passwords, two-factor and locked accounts' },
    { key: 'bugs', label: 'Bugs', value: 97, description: 'Errors reported in the app' },
    { key: 'feature', label: 'Feature requests', value: 58 },
    { key: 'other', label: 'Other', value: 35 },
];

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 });
const euroFull = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const percentOne = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const formatEuro = (value: number) => euro.format(value);
const formatEuroFull = (value: number) => euroFull.format(value);
const formatShare = (share: number) => percentOne.format(share);
const formatTickets = (value: number) => `${value} tickets`;

const tooltipTitleStyle: React.CSSProperties = { fontWeight: 600 };
const renderTicketTooltip = (info: PolarAreaChartWedgeInfo) => (
    <>
        <span style={tooltipTitleStyle}>{info.datum.label}</span>
        <span>{`${info.value} tickets · ${formatShare(info.share)} of all`}</span>
        {info.datum.description && <span>{info.datum.description}</span>}
        <span>{info.share > 0.25 ? 'Needs a dedicated owner' : 'Handled by the rotation'}</span>
    </>
);

const code = `const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', notation: 'compact' });

<PolarAreaChart
    data={regions}
    locale="de-DE"
    formatValue={(value) => euro.format(value)}
    formatTick={(value) => euro.format(value)}
    valueLabels
/>

<PolarAreaChart
    data={tickets}
    formatPercent={(share) => percent.format(share)}
    formatLabel={(wedge) => \`\${wedge.value}\`}
    renderTooltip={(wedge) => <TicketTooltip wedge={wedge} />}
/>`;

const Formatting: React.FC = () => (
    <>
        <ComponentDemo
            title="Locale, Formatting & Custom Tooltips"
            description="locale sets the default number format. formatValue, formatPercent, formatTick and formatLabel control every number on the chart, and renderTooltip replaces the tooltip content."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>German locale with currency</span>
                    <PolarAreaChart
                        data={revenueData}
                        locale="de-DE"
                        formatValue={formatEuroFull}
                        formatTick={formatEuro}
                        formatLabel={(info) => formatEuro(info.value)}
                        valueLabels
                        legendValue="percent"
                        height={280}
                        ariaLabel="Umsatz nach Region"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Custom tooltip and share format</span>
                    <PolarAreaChart
                        data={ticketData}
                        formatValue={formatTickets}
                        formatPercent={formatShare}
                        renderTooltip={renderTicketTooltip}
                        valueLabels
                        labelContent="percent"
                        padAngle={2}
                        height={280}
                        ariaLabel="Support tickets by topic"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Formatting;
