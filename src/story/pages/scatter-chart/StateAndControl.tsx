import React, { useState } from 'react';

import { ScatterChart } from '../../../charts';
import type { ScatterChartSeries } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, countrySeries, randomizeBubbles } from './scatter-chart-story-data';

const code = `const [hidden, setHidden] = useState<string[]>([]);

<ScatterChart
    series={countries}
    loading={loading}
    hiddenSeries={hidden}
    onHiddenSeriesChange={setHidden}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>([]);
    const [seed, setSeed] = useState(1);
    const [series, setSeries] = useState<ScatterChartSeries[]>(countrySeries);

    const shuffle = () => {
        const next = seed + 1;
        setSeed(next);
        setSeries(randomizeBubbles(next));
    };

    return (
        <>
            <ComponentDemo
                title="Loading, Controlled Legend & Live Data"
                description="loading shows a placeholder while data is fetched. hiddenSeries keeps the legend in your own state so other UI can drive it. Give points a key and they glide to their new position and size when the data changes."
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
                        <Button size="sm" layout="outlined" onClick={() => setHidden(['asia', 'africa'])} disabled={hidden.includes('asia') && hidden.includes('africa')}>
                            Hide Asia and Africa
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <ScatterChart
                            series={series}
                            xScale="log"
                            xMin={500}
                            xMax={100000}
                            yMin={45}
                            yMax={90}
                            loading={loading}
                            hiddenSeries={hidden}
                            onHiddenSeriesChange={setHidden}
                            sizeLabel="Population (M)"
                            ariaLabel="GDP, life expectancy and population by country"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`Hidden series: ${hidden.length ? hidden.join(', ') : 'none'}.`}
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
