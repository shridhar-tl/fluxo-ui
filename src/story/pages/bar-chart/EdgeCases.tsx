import React, { useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartReferenceLine } from '../../../charts';
import { Card, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import {
    captionStyle,
    clippedData,
    colorBySign,
    emptyData,
    invalidData,
    longLabelData,
    manyCategoryData,
    manyRowsData,
    mixedData,
    negativeData,
    nullData,
    singleDatum,
    singleSeries,
    stackedMixedData,
    stackedMixedSeries,
    zeroData,
    zeroGapData,
} from './bar-chart-story-data';

const gridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', width: '100%' };
const outsideLines: BarChartReferenceLine[] = [
    { value: 50, label: 'Target 50', color: 'success' },
    { value: -15, label: 'Floor -15', color: 'danger', dashed: false },
];
const percentFormat = (value: number) => `${value}%`;
const toNumber = (value: number | [number, number]) => Math.round(Array.isArray(value) ? value[0] : value);
const cardHeight = 180;

const code = `<BarChart data={[]} series={series} />
<BarChart data={[{ label: 'A', values: { value: Number.NaN } }]} series={series} />
<BarChart data={allZeros} series={series} />
<BarChart mode="stacked" data={gainsAndLosses} series={threeSeries} />
<BarChart data={weekly} series={series} referenceLines={[{ value: 50, label: 'Target 50' }]} />
<BarChart data={weekly} series={series} min={-20} max={100} showValues />
<BarChart orientation="horizontal" data={segments} series={series} categoryLabelWidth={140} />`;

const EdgeCases: React.FC = () => {
    const [frameWidth, setFrameWidth] = useState(100);

    return (
        <>
            <ComponentDemo
                title="Edge Cases"
                description="Missing and invalid values, flat or negative data, out-of-range values, long labels and crowded axes are handled without breaking the layout."
            >
                <div style={stackStyle}>
                    <div style={gridStyle}>
                        <Card title="No data" padding="sm">
                            <BarChart data={emptyData} series={singleSeries} height={cardHeight} />
                            <div style={captionStyle}>Shows the empty message with an accessible name.</div>
                        </Card>
                        <Card title="All values missing" padding="sm">
                            <BarChart data={nullData} series={singleSeries} height={cardHeight} emptyMessage="Nothing reported yet" />
                            <div style={captionStyle}>null and undefined values count as missing.</div>
                        </Card>
                        <Card title="NaN and Infinity" padding="sm">
                            <BarChart data={invalidData} series={singleSeries} height={cardHeight} />
                            <div style={captionStyle}>Non-finite values are skipped and listed as No data in the screen reader table.</div>
                        </Card>
                        <Card title="All zeros" padding="sm">
                            <BarChart data={zeroData} series={singleSeries} height={cardHeight} />
                            <div style={captionStyle}>The axis keeps a 0 to 1 range; zero bars stay reachable with the arrow keys.</div>
                        </Card>
                        <Card title="Single category" padding="sm">
                            <BarChart data={singleDatum} series={singleSeries} height={cardHeight} showValues />
                            <div style={captionStyle}>One bar centered in the plot.</div>
                        </Card>
                        <Card title="All negative" padding="sm">
                            <BarChart data={negativeData} series={singleSeries} height={cardHeight} showValues />
                            <div style={captionStyle}>Bars hang down from a zero baseline at the top.</div>
                        </Card>
                        <Card title="Mixed signs and zero" padding="sm">
                            <BarChart data={mixedData} series={singleSeries} height={cardHeight} getBarColor={colorBySign} showValues />
                            <div style={captionStyle}>Wednesday is 0: no bar is drawn, but it has a tooltip.</div>
                        </Card>
                        <Card title="Zero bars in navigation" padding="sm">
                            <BarChart data={zeroGapData} series={singleSeries} height={cardHeight} />
                            <div style={captionStyle}>Focus the chart and press the arrow keys to land on B and D.</div>
                        </Card>
                        <Card title="Stacked, mixed signs" padding="sm">
                            <BarChart mode="stacked" data={stackedMixedData} series={stackedMixedSeries} height={cardHeight} showValues />
                            <div style={captionStyle}>Positives stack up and negatives stack down from 0. Toggle series in the legend.</div>
                        </Card>
                        <Card title="Reference lines outside the data" padding="sm">
                            <BarChart data={zeroGapData} series={singleSeries} height={cardHeight} referenceLines={outsideLines} />
                            <div style={captionStyle}>The axis extends to include the target at 50 and the floor at -15.</div>
                        </Card>
                        <Card title="Clipped by min and max" padding="sm">
                            <BarChart data={clippedData} series={singleSeries} height={cardHeight} min={-20} max={100} formatValue={percentFormat} formatTick={percentFormat} showValues />
                            <div style={captionStyle}>
                                With min -20 and max 100, values of 120%, 150% and -40% are clipped at the edge with a break mark. Labels, tooltips and the
                                table show the true value.
                            </div>
                        </Card>
                        <Card title="Long labels, vertical" padding="sm">
                            <BarChart data={longLabelData} series={singleSeries} height={cardHeight} />
                            <div style={captionStyle}>Labels are truncated; hover a label or bar for the full text.</div>
                        </Card>
                    </div>
                    <Card title="Long labels, horizontal" padding="sm">
                        <BarChart orientation="horizontal" data={longLabelData} series={singleSeries} categoryLabelWidth={160} barSize={32} showValues />
                        <div style={captionStyle}>A 160px label column; longer labels end with an ellipsis.</div>
                    </Card>
                    <Card title="Many categories and container resize" padding="sm">
                        <div style={{ ...rowStyle, gap: '1rem', marginBottom: '0.75rem' }}>
                            <span style={rowLabelStyle}>Width</span>
                            <div style={{ flex: '1 1 200px', maxWidth: 320 }}>
                                <Slider
                                    ariaLabel="Chart container width"
                                    value={frameWidth}
                                    min={30}
                                    max={100}
                                    step={10}
                                    snap
                                    showValue
                                    valueFormat={percentFormat}
                                    onChange={(value) => setFrameWidth(toNumber(value))}
                                />
                            </div>
                        </div>
                        <div style={{ width: `${frameWidth}%` }}>
                            <BarChart data={manyCategoryData} series={singleSeries} height={200} ariaLabel="Daily values for 60 days" />
                        </div>
                        <div style={captionStyle}>60 columns: crowded labels are skipped instead of overlapping, and the chart redraws when its container resizes.</div>
                    </Card>
                    <Card title="Many rows, horizontal" padding="sm">
                        <BarChart orientation="horizontal" data={manyRowsData} series={singleSeries} barSize={20} ariaLabel="Value per store" />
                        <div style={captionStyle}>18 rows at 20px each: the height grows with the rows.</div>
                    </Card>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default EdgeCases;
