import React from 'react';

import { RadarChart } from '../../../components';
import type { RadarChartAxisInfo, RadarChartDatum, RadarChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle } from './radar-chart-story-data';

const shareSeries: RadarChartSeries[] = [
    { key: 'web', label: 'Web', color: 'primary' },
    { key: 'mobile', label: 'Mobile', color: '#db2777' },
];

const shareData: RadarChartDatum[] = [
    { label: 'Signup', values: { web: 0.82, mobile: 0.64 } },
    { label: 'Activation', values: { web: 0.61, mobile: 0.55 } },
    { label: 'Retention', values: { web: 0.44, mobile: 0.58 } },
    { label: 'Referral', values: { web: 0.18, mobile: 0.31 } },
    { label: 'Revenue', values: { web: 0.27, mobile: 0.12 } },
];

const revenueSeries: RadarChartSeries[] = [{ key: 'revenue', label: 'Umsatz', color: 'success' }];

const revenueData: RadarChartDatum[] = [
    { label: 'Nord', values: { revenue: 1284000 } },
    { label: 'Ost', values: { revenue: 942500 } },
    { label: 'Süd', values: { revenue: 1630250 } },
    { label: 'West', values: { revenue: 1105750 } },
    { label: 'Mitte', values: { revenue: 715400 } },
];

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 });
const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const formatPercent = (value: number) => percent.format(value);
const formatEuro = (value: number) => euro.format(value);

const tooltipTitleStyle: React.CSSProperties = { fontWeight: 600 };
const renderFunnelTooltip = (info: RadarChartAxisInfo) => {
    const [web, mobile] = info.points;
    const gap = web && mobile ? Math.round((web.value - mobile.value) * 100) : null;
    return (
        <>
            <span style={tooltipTitleStyle}>{info.datum.label}</span>
            {info.points.map((point) => (
                <span key={point.series.key}>{`${point.series.label}: ${formatPercent(point.value)}`}</span>
            ))}
            {gap !== null && <span>{gap === 0 ? 'Web and mobile are level' : gap > 0 ? `Web leads by ${gap} points` : `Web trails by ${-gap} points`}</span>}
        </>
    );
};

const code = `<RadarChart data={funnel} series={platforms} max={1} formatValue={(v) => percent.format(v)} formatTick={(v) => percent.format(v)} renderTooltip={renderFunnelTooltip} />

<RadarChart data={regions} series={revenue} locale="de-DE" formatValue={(v) => euro.format(v)} valueLabels />`;

const Formatting: React.FC = () => (
    <>
        <ComponentDemo
            title="Locale, Formatting & Custom Tooltips"
            description="formatValue, formatTick and formatLabel control every number on the chart; locale sets the default number format. renderTooltip replaces the tooltip content."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Percentages with a custom tooltip</span>
                    <RadarChart
                        data={shareData}
                        series={shareSeries}
                        max={1}
                        formatValue={formatPercent}
                        formatTick={formatPercent}
                        renderTooltip={renderFunnelTooltip}
                        height={280}
                        ariaLabel="Conversion rate by funnel stage for web and mobile"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>German locale with currency labels</span>
                    <RadarChart
                        data={revenueData}
                        series={revenueSeries}
                        locale="de-DE"
                        formatValue={formatEuro}
                        valueLabels
                        valueLabelFontSize={10}
                        height={280}
                        ariaLabel="Umsatz nach Region"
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
