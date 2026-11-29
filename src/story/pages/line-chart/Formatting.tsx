import React from 'react';

import { LineChart } from '../../../components';
import type { LineChartDatum, LineChartIndexInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { chartFrameStyle, stockData, stockSeries } from './line-chart-story-data';

const tooltipStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.25rem' };
const changeStyle = (positive: boolean): React.CSSProperties => ({ color: positive ? '#4ade80' : '#f87171', fontWeight: 600 });
const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const dayFormat = new Intl.DateTimeFormat('de-DE', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const twoSeries = stockSeries.slice(0, 2);

const formatEuro = (value: number) => euro.format(value);
const formatDay = (datum: LineChartDatum) => (datum.x instanceof Date ? dayFormat.format(datum.x) : String(datum.x));

const renderTooltip = (info: LineChartIndexInfo) => (
    <div style={tooltipStyle}>
        <strong>{formatDay(info.datum)}</strong>
        {info.points.map((point) => {
            const change = point.value - 100;
            return (
                <span key={point.series.key}>
                    {point.series.label}: {euro.format(point.value)}{' '}
                    <span style={changeStyle(change >= 0)}>
                        {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
                    </span>
                </span>
            );
        })}
    </div>
);

const code = `<LineChart
    data={prices}
    series={stocks}
    locale="de-DE"
    timeZone="Europe/Berlin"
    formatValue={(value) => euro.format(value)}
    formatTick={(value) => euro.format(value)}
    formatX={(datum) => dayFormat.format(datum.x)}
    renderTooltip={(info) => <MyTooltip info={info} />}
/>`;

const Formatting: React.FC = () => (
    <>
        <ComponentDemo
            title="Locale, Formatters & Custom Tooltips"
            description="locale and timeZone drive the default number and date formats. formatValue, formatTick, formatX and formatXTick override any text, and renderTooltip replaces the tooltip content."
        >
            <div style={stackStyle}>
                <div style={chartFrameStyle}>
                    <LineChart
                        data={stockData}
                        series={twoSeries}
                        locale="de-DE"
                        timeZone="Europe/Berlin"
                        formatValue={formatEuro}
                        formatTick={formatEuro}
                        formatX={formatDay}
                        renderTooltip={renderTooltip}
                        curve="smooth"
                        ariaLabel="Share prices in euro"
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
