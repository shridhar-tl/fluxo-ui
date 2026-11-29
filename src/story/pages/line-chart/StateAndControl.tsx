import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartXRange } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, trafficData, trafficSeries } from './line-chart-story-data';

const firstHalf: LineChartXRange = { from: 0, to: 5 };
const lastQuarter: LineChartXRange = { from: 9, to: 11 };

const code = `const [hidden, setHidden] = useState<string[]>(['referral']);
const [range, setRange] = useState<LineChartXRange | null>(null);

<LineChart
    data={visits}
    series={channels}
    loading={loading}
    hiddenSeries={hidden}
    onHiddenSeriesChange={setHidden}
    zoomable
    xRange={range}
    onXRangeChange={setRange}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>(['referral']);
    const [range, setRange] = useState<LineChartXRange | null>(null);

    return (
        <>
            <ComponentDemo
                title="Loading, Controlled Legend & Controlled Zoom"
                description="loading shows a skeleton while data is fetched. hiddenSeries and xRange keep the legend and the visible range in your own state, so other UI can drive them. On a category axis the range uses row indexes."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <Button size="sm" layout="outlined" onClick={() => setLoading((value) => !value)}>
                            {loading ? 'Show data' : 'Show loading'}
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden([])} disabled={!hidden.length}>
                            Show all series
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setRange(firstHalf)}>
                            First half
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setRange(lastQuarter)}>
                            Last quarter
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setRange(null)} disabled={!range}>
                            Full year
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={trafficData}
                            series={trafficSeries}
                            loading={loading}
                            hiddenSeries={hidden}
                            onHiddenSeriesChange={setHidden}
                            zoomable
                            xRange={range}
                            onXRangeChange={setRange}
                            markers="always"
                            ariaLabel="Monthly visits by channel"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`Hidden series: ${hidden.length ? hidden.join(', ') : 'none'}. `}
                        {range ? `Visible months ${trafficData[Math.round(range.from)]?.x} – ${trafficData[Math.round(range.to)]?.x}.` : 'Showing all months.'}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default StateAndControl;
