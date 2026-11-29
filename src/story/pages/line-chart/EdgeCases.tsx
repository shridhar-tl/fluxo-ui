import React from 'react';

import { LineChart } from '../../../charts';
import type { LineChartDatum, LineChartSeries } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { captionStyle, cardGridStyle } from './line-chart-story-data';

const single: LineChartSeries[] = [{ key: 'v', label: 'Value' }];
const pair: LineChartSeries[] = [
    { key: 'v', label: 'Value' },
    { key: 'w', label: 'Other' },
];
const cardHeight = 170;

const emptyData: LineChartDatum[] = [];
const missingData: LineChartDatum[] = [
    { x: 'A', values: { v: null } },
    { x: 'B', values: { v: Number.NaN } },
    { x: 'C', values: { v: Number.POSITIVE_INFINITY } },
];
const singlePoint: LineChartDatum[] = [{ x: 'Only', values: { v: 42 } }];
const flatData: LineChartDatum[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((x) => ({ x, values: { v: 7 } }));
const negativeData: LineChartDatum[] = [-12, -4, 6, 14, -8, -20, 3, 9].map((v, i) => ({ x: i + 1, values: { v } }));
const hugeNumbers: LineChartDatum[] = [1.2e9, 3.4e9, 2.8e9, 5.1e9, 4.6e9].map((v, i) => ({ x: 2021 + i, values: { v } }));
const tinyNumbers: LineChartDatum[] = [0.00012, 0.00018, 0.00009, 0.00021].map((v, i) => ({ x: i, values: { v } }));
const unsortedData: LineChartDatum[] = [5, 1, 4, 2, 3].map((x) => ({ x, values: { v: x * x } }));
const outOfRange: LineChartDatum[] = [20, 60, 140, 80, -30, 50].map((v, i) => ({ x: i, values: { v } }));
const oneSeriesMissing: LineChartDatum[] = [3, 5, 4, 6].map((v, i) => ({ x: i, values: { v, w: null } }));
const longLabels: LineChartDatum[] = [
    'North American enterprise segment',
    'Western European mid-market',
    'Asia Pacific small business',
    'Latin American public sector',
    'Middle East and Africa partners',
    'Nordic direct sales',
].map((x, i) => ({ x, values: { v: 20 + ((i * 7) % 11) } }));
const invalidX: LineChartDatum[] = [
    { x: new Date(Date.UTC(2026, 0, 1)), values: { v: 3 } },
    { x: new Date(Number.NaN), values: { v: 99 } },
    { x: new Date(Date.UTC(2026, 0, 3)), values: { v: 5 } },
];
const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact' });
const formatCompact = (value: number) => compactFormat.format(value);
const formatScientific = (value: number) => value.toExponential(2);
const formatScientificTick = (value: number) => value.toExponential(1);

const cases: { title: string; caption: string; node: React.ReactNode }[] = [
    { title: 'No data', caption: 'Shows the empty message with an accessible name.', node: <LineChart data={emptyData} series={single} height={cardHeight} /> },
    { title: 'Every value missing', caption: 'null, NaN and Infinity are ignored.', node: <LineChart data={missingData} series={single} height={cardHeight} /> },
    { title: 'Single point', caption: 'Drawn as a marker in the middle of the axis.', node: <LineChart data={singlePoint} series={single} height={cardHeight} /> },
    { title: 'Flat values', caption: 'The value axis pads around a constant line.', node: <LineChart data={flatData} series={single} height={cardHeight} /> },
    { title: 'Negative values', caption: 'A zero line marks where values cross 0.', node: <LineChart data={negativeData} series={single} area height={cardHeight} /> },
    { title: 'Billions', caption: 'Ticks switch to compact notation.', node: <LineChart data={hugeNumbers} series={single} formatValue={formatCompact} height={cardHeight} /> },
    { title: 'Tiny decimals', caption: 'Nice ticks for very small steps.', node: <LineChart data={tinyNumbers} series={single} formatValue={formatScientific} formatTick={formatScientificTick} height={cardHeight} /> },
    { title: 'Unsorted x', caption: 'Rows on numeric axes are sorted by x.', node: <LineChart data={unsortedData} series={single} markers="always" height={cardHeight} /> },
    { title: 'Values outside min / max', caption: 'Lines are clipped at the plot edges.', node: <LineChart data={outOfRange} series={single} min={0} max={100} height={cardHeight} /> },
    { title: 'Series without values', caption: 'The empty series keeps its legend entry.', node: <LineChart data={oneSeriesMissing} series={pair} height={cardHeight} /> },
    { title: 'Long category labels', caption: 'Labels rotate and truncate with a native tooltip.', node: <LineChart data={longLabels} series={single} height={220} /> },
    { title: 'Invalid dates', caption: 'Rows whose x cannot be read are skipped.', node: <LineChart data={invalidX} series={single} markers="always" height={cardHeight} /> },
];

const code = `<LineChart data={[]} series={series} />
<LineChart data={[{ x: 'A', values: { v: null } }]} series={series} />
<LineChart data={[{ x: 'Only', values: { v: 42 } }]} series={series} />
<LineChart data={readings} series={series} min={0} max={100} />`;

const EdgeCases: React.FC = () => (
    <>
        <ComponentDemo title="Edge Cases" description="Empty, missing, flat, negative, huge, tiny, unsorted and out-of-range data, empty series and crowded labels never break the layout.">
            <div style={cardGridStyle}>
                {cases.map((item) => (
                    <Card key={item.title} title={item.title} padding="sm">
                        {item.node}
                        <div style={captionStyle}>{item.caption}</div>
                    </Card>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default EdgeCases;
