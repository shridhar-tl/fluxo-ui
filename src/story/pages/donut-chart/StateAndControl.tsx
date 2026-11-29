import React, { useState } from 'react';

import { DonutChart } from '../../../charts';
import type { DonutChartDatum } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, randomizeTraffic, trafficData } from './donut-chart-story-data';

const code = `const [hidden, setHidden] = useState<string[]>(['referral']);

<DonutChart
    data={visits}
    loading={loading}
    hiddenSlices={hidden}
    onHiddenSlicesChange={setHidden}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>(['referral']);
    const [seed, setSeed] = useState(1);
    const [data, setData] = useState<DonutChartDatum[]>(trafficData);

    const shuffle = () => {
        const next = seed + 1;
        setSeed(next);
        setData(randomizeTraffic(next));
    };

    return (
        <>
            <ComponentDemo
                title="Loading, Controlled Legend & Live Data"
                description="loading shows a placeholder ring while data is fetched. hiddenSlices keeps the legend in your own state so other UI can drive it. When data changes, slices animate smoothly to their new sizes."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <Button size="sm" layout="outlined" onClick={() => setLoading((value) => !value)}>
                            {loading ? 'Show data' : 'Show loading'}
                        </Button>
                        <Button size="sm" layout="outlined" onClick={shuffle}>
                            New data
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden([])} disabled={!hidden.length}>
                            Show all slices
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden(['direct', 'search'])}>
                            Hide the two largest
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <DonutChart data={data} loading={loading} hiddenSlices={hidden} onHiddenSlicesChange={setHidden} legendValue="value" ariaLabel="Visits by traffic source" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`Hidden slices: ${hidden.length ? hidden.join(', ') : 'none'}.`}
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
