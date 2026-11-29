import React from 'react';

import { RadarChart } from '../../../components';
import type { RadarChartDatum, RadarChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, chartFrameStyle, productData, productSeries, skillData, skillSeries } from './radar-chart-story-data';

const longLabels: RadarChartDatum[] = [
    { label: 'Customer satisfaction score', values: { q1: 72, q2: 81 } },
    { label: 'Net promoter score across all regions', values: { q1: 45, q2: 58 } },
    { label: 'First response time', values: { q1: 66, q2: 74 } },
    { label: 'Resolution rate', values: { q1: 83, q2: 88 } },
    { label: 'Knowledge base coverage', values: { q1: 51, q2: 69 } },
];

const quarterSeries: RadarChartSeries[] = [
    { key: 'q1', label: 'Q1' },
    { key: 'q2', label: 'Q2' },
];

const labelledSeries: RadarChartSeries[] = [{ ...productSeries[0], valueLabels: true }, productSeries[1]];

const legendPositions = ['top', 'bottom', 'left', 'right'] as const;

const code = `<RadarChart data={data} series={[{ key: 'ours', label: 'Our product', valueLabels: true }, rival]} legendPosition="right" />

<RadarChart data={data} series={series} axisLabelMaxWidth={110} axisLabelFontSize={11} />`;

const LabelsAndLegend: React.FC = () => (
    <>
        <ComponentDemo title="Value Labels" description="valueLabels prints every value next to its point. Turn it on for a single series to keep busy charts readable.">
            <div style={chartFrameStyle}>
                <RadarChart data={productData} series={labelledSeries} max={10} legendPosition="right" ariaLabel="Product ratings with values" />
            </div>
        </ComponentDemo>
        <ComponentDemo title="Long Axis Labels" description="Long labels are shortened to axisLabelMaxWidth and shown in full on hover; the web shrinks to make room for them.">
            <div style={chartFrameStyle}>
                <RadarChart data={longLabels} series={quarterSeries} axisLabelMaxWidth={110} axisLabelFontSize={11} max={100} ariaLabel="Support quality scores for Q1 and Q2" />
            </div>
        </ComponentDemo>
        <ComponentDemo title="Legend Positions" description="Place the legend on any side. Click an entry to hide or show its series; hover it to highlight the series.">
            <div style={cardGridStyle}>
                {legendPositions.map((position) => (
                    <div key={position} style={cardStyle}>
                        <span style={cardTitleStyle}>{`legendPosition="${position}"`}</span>
                        <RadarChart data={skillData} series={skillSeries} height={240} legendPosition={position} ariaLabel={`Skill scores with the legend on the ${position}`} />
                    </div>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default LabelsAndLegend;
