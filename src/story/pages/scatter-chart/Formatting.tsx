import React from 'react';

import { ScatterChart } from '../../../components';
import type { ScatterChartPointInfo, ScatterChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle } from './scatter-chart-story-data';

const flatSeries: ScatterChartSeries[] = [
    {
        key: 'flats',
        label: 'Wohnungen',
        data: [
            { label: 'Altbau Mitte', x: 62, y: 1480 },
            { label: 'Neubau Nord', x: 85, y: 1720 },
            { label: 'Loft Ost', x: 120, y: 2650 },
            { label: 'Studio Süd', x: 34, y: 890 },
            { label: 'Penthouse West', x: 148, y: 3990 },
            { label: 'Reihenhaus', x: 110, y: 1950 },
        ],
    },
];

const dealSeries: ScatterChartSeries[] = [
    {
        key: 'deals',
        label: 'Deals',
        data: [
            { key: 'd1', label: 'Acme renewal', x: 12, y: 0.82, size: 48000, description: 'Champion confirmed budget' },
            { key: 'd2', label: 'Globex expansion', x: 45, y: 0.55, size: 125000, description: 'Waiting on legal review' },
            { key: 'd3', label: 'Initech pilot', x: 30, y: 0.35, size: 18000 },
            { key: 'd4', label: 'Umbrella platform', x: 70, y: 0.2, size: 260000, description: 'Competing with an incumbent' },
            { key: 'd5', label: 'Hooli add-on', x: 8, y: 0.9, size: 9000 },
        ],
    },
];

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const squareMeters = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const formatEuro = (value: number) => euro.format(value);
const formatArea = (value: number) => `${squareMeters.format(value)} m²`;
const formatPercent = (value: number) => percent.format(value);
const formatDays = (value: number) => `${value} d`;
const formatUsd = (value: number) => usd.format(value);

const tooltipTitleStyle: React.CSSProperties = { fontWeight: 600 };
const renderDealTooltip = (info: ScatterChartPointInfo) => (
    <>
        <span style={tooltipTitleStyle}>{info.point.label}</span>
        <span>{`${formatUsd(info.size ?? 0)} · ${formatPercent(info.y)} likely · ${info.x} days open`}</span>
        <span>{`Weighted value ${formatUsd((info.size ?? 0) * info.y)}`}</span>
        {info.point.description && <span>{info.point.description}</span>}
    </>
);

const code = `const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

<ScatterChart
    series={flats}
    locale="de-DE"
    formatX={(value) => \`\${value} m²\`}
    formatY={(value) => euro.format(value)}
    formatYTick={(value) => euro.format(value)}
/>

<ScatterChart
    series={deals}
    formatY={(value) => percent.format(value)}
    formatSize={(value) => usd.format(value)}
    renderTooltip={(point) => <DealTooltip point={point} />}
/>`;

const Formatting: React.FC = () => (
    <>
        <ComponentDemo
            title="Locale, Formatting & Custom Tooltips"
            description="locale formats every number for your users. formatX, formatY and formatSize change values in tooltips, labels and the screen reader table, the tick formatters change the axes, and renderTooltip replaces the tooltip content."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>German locale and euros</span>
                    <ScatterChart
                        series={flatSeries}
                        locale="de-DE"
                        xAxisLabel="Fläche"
                        yAxisLabel="Miete"
                        formatX={formatArea}
                        formatY={formatEuro}
                        formatYTick={formatEuro}
                        trendline="linear"
                        ariaLabel="Wohnfläche und Miete"
                    />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Custom tooltip</span>
                    <ScatterChart
                        series={dealSeries}
                        xAxisLabel="Days open"
                        yAxisLabel="Likelihood"
                        sizeLabel="Deal size"
                        formatX={formatDays}
                        formatY={formatPercent}
                        formatYTick={formatPercent}
                        formatSize={formatUsd}
                        yMin={0}
                        yMax={1}
                        renderTooltip={renderDealTooltip}
                        ariaLabel="Open deals by age and likelihood"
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
