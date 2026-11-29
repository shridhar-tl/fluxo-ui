import React, { useState } from 'react';

import { PolarAreaChart } from '../../../charts';
import type { PolarAreaChartDatum } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { channelData, chartFrameStyle, randomizeChannels } from './polar-area-chart-story-data';

const code = `const [hidden, setHidden] = useState<string[]>([]);

<PolarAreaChart
    data={visits}
    loading={loading}
    hiddenKeys={hidden}
    onHiddenKeysChange={setHidden}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>([]);
    const [seed, setSeed] = useState(1);
    const [data, setData] = useState<PolarAreaChartDatum[]>(channelData);

    const shuffle = () => {
        const next = seed + 1;
        setSeed(next);
        setData(randomizeChannels(next));
    };

    return (
        <>
            <ComponentDemo
                title="Loading, Controlled Legend & Live Data"
                description="loading shows a placeholder while data is fetched. hiddenKeys keeps the legend in your own state so other UI can drive it. When data changes or a category is hidden, the wedges animate to their new size and angle."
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
                            Show all
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden(['search', 'direct'])} disabled={hidden.includes('search') && hidden.includes('direct')}>
                            Hide the two largest
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <PolarAreaChart data={data} loading={loading} hiddenKeys={hidden} onHiddenKeysChange={setHidden} legendValue="percent" ariaLabel="Visits by channel" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`Hidden categories: ${hidden.length ? hidden.join(', ') : 'none'}.`}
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
