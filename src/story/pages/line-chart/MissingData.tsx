import React from 'react';

import { LineChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { captionStyle, chartFrameStyle, gapData, gapSeries } from './line-chart-story-data';

const code = `const series = [
    { key: 'a', label: 'Gaps' },
    { key: 'b', label: 'Connected', connectNulls: true },
];
const data = [
    { x: 1, values: { a: 10, b: 20 } },
    { x: 2, values: { a: null, b: null } },
    { x: 3, values: { a: 18, b: 27 } },
];

<LineChart data={data} series={series} markers="always" />`;

const MissingData: React.FC = () => (
    <>
        <ComponentDemo
            title="Gaps & Connected Nulls"
            description="null, undefined, NaN and Infinity are missing values. Lines break at gaps unless connectNulls bridges them; isolated points between gaps always keep a marker so they stay visible."
        >
            <div style={stackStyle}>
                <div style={chartFrameStyle}>
                    <LineChart data={gapData} series={gapSeries} markers="always" ariaLabel="Readings with missing values" />
                </div>
                <div style={captionStyle}>Tooltips and the arrow keys skip x positions where every series is missing.</div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default MissingData;
