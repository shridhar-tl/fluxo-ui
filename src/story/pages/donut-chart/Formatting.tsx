import React, { useCallback } from 'react';

import { DonutChart } from '../../../components';
import type { DonutChartSliceInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { budgetData, cardGridStyle, cardStyle, cardTitleStyle, trafficData } from './donut-chart-story-data';

const euroFormatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const formatEuro = (value: number) => euroFormatter.format(value);
const formatLabel = (info: DonutChartSliceInfo) => `${info.datum.label} · ${Math.round(info.share * 100)}%`;

const tipStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.25rem', minWidth: '10rem' };
const tipTitleStyle: React.CSSProperties = { fontWeight: 600 };
const barTrackStyle: React.CSSProperties = { height: 6, borderRadius: 3, background: 'color-mix(in srgb, currentColor 20%, transparent)', overflow: 'hidden' };

const code = `<DonutChart data={budget} locale="de-DE" formatValue={(value) => euro.format(value)} />

<DonutChart
    data={visits}
    formatLabel={(slice) => \`\${slice.datum.label} · \${Math.round(slice.share * 100)}%\`}
    renderTooltip={(slice) => (
        <div>
            <strong>{slice.datum.label}</strong>
            <span>{slice.value} visits</span>
        </div>
    )}
/>`;

const Formatting: React.FC = () => {
    const renderTooltip = useCallback(
        (info: DonutChartSliceInfo) => (
            <div style={tipStyle}>
                <span style={tipTitleStyle}>{info.datum.label}</span>
                <span>{`${info.value.toLocaleString('en-US')} visits`}</span>
                <div style={barTrackStyle} aria-hidden="true">
                    <div style={{ width: `${Math.round(info.share * 100)}%`, height: '100%', background: 'currentColor' }} />
                </div>
            </div>
        ),
        [],
    );

    return (
        <>
            <ComponentDemo
                title="Locale, Formatters & Custom Tooltips"
                description="locale formats values and percentages for your audience. formatValue, formatPercent and formatLabel control the text, and renderTooltip replaces the tooltip content."
            >
                <div style={cardGridStyle}>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>German locale with euros</span>
                        <DonutChart data={budgetData} locale="de-DE" formatValue={formatEuro} legendValue="value" legendPosition="bottom" height={240} ariaLabel="Monatsbudget" />
                    </div>
                    <div style={cardStyle}>
                        <span style={cardTitleStyle}>Custom labels and tooltip</span>
                        <DonutChart
                            data={trafficData}
                            formatLabel={formatLabel}
                            labelPosition="outside"
                            renderTooltip={renderTooltip}
                            tooltipFollowPointer
                            showLegend={false}
                            height={240}
                            ariaLabel="Visits by traffic source"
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

export default Formatting;
