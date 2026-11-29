import React, { useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartCategoryInfo } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { channelData, channelSeries, chartFrameStyle } from './bar-chart-story-data';

const code = `const [hidden, setHidden] = useState<string[]>(['referral']);

<BarChart
    data={visitsByQuarter}
    series={channels}
    loading={loading}
    hiddenSeries={hidden}
    onHiddenSeriesChange={setHidden}
    onCategoryClick={(info) => setSelected(info)}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>(['referral']);
    const [selected, setSelected] = useState<BarChartCategoryInfo | null>(null);

    return (
        <>
            <ComponentDemo
                title="Loading, controlled legend & category clicks"
                description="loading shows a skeleton while data is fetched. hiddenSeries and onHiddenSeriesChange keep the legend state in your own state. onCategoryClick receives the clicked category with all its bars."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <Button size="sm" layout="outlined" onClick={() => setLoading((value) => !value)}>
                            {loading ? 'Show data' : 'Show loading'}
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden([])} disabled={!hidden.length}>
                            Show all series
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <BarChart
                            data={channelData}
                            series={channelSeries}
                            loading={loading}
                            hiddenSeries={hidden}
                            onHiddenSeriesChange={setHidden}
                            onCategoryClick={setSelected}
                            height={240}
                            ariaLabel="Visits per quarter by channel"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {selected
                            ? `${selected.datum.label}: ${selected.bars.map((bar) => `${bar.series.label} ${bar.value}`).join(', ')}`
                            : `Hidden series: ${hidden.length ? hidden.join(', ') : 'none'}. Click a quarter to select it.`}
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
