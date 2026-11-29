import React, { useState } from 'react';

import { RadarChart } from '../../../charts';
import type { RadarChartDatum } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, randomizeSkills, skillData, skillSeries } from './radar-chart-story-data';

const code = `const [hidden, setHidden] = useState<string[]>([]);

<RadarChart
    data={scores}
    series={series}
    loading={loading}
    max={100}
    hiddenSeries={hidden}
    onHiddenSeriesChange={setHidden}
/>`;

const StateAndControl: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [hidden, setHidden] = useState<string[]>([]);
    const [seed, setSeed] = useState(1);
    const [data, setData] = useState<RadarChartDatum[]>(skillData);

    const shuffle = () => {
        const next = seed + 1;
        setSeed(next);
        setData(randomizeSkills(next));
    };

    return (
        <>
            <ComponentDemo
                title="Loading, Controlled Legend & Live Data"
                description="loading shows a placeholder while data is fetched. hiddenSeries keeps the legend in your own state so other UI can drive it. When data changes, the shapes morph smoothly to their new values."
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
                            Show all series
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setHidden(['sam'])} disabled={hidden.includes('sam')}>
                            Hide Sam
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <RadarChart data={data} series={skillSeries} loading={loading} max={100} hiddenSeries={hidden} onHiddenSeriesChange={setHidden} ariaLabel="Skill scores by area" />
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
