import React from 'react';

import { ScatterChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { bodySeries, chartFrameStyle } from './scatter-chart-story-data';

const code = `import { ScatterChart } from 'fluxo-ui/charts';

const series = [
    { key: 'female', label: 'Female', data: [{ x: 161.2, y: 51.6 }, { x: 167.5, y: 59 }, { x: 159.5, y: 49.2 }] },
    { key: 'male', label: 'Male', marker: 'diamond', data: [{ x: 174, y: 65.6 }, { x: 175.3, y: 71.8 }, { x: 193.5, y: 80.7 }] },
];

<ScatterChart series={series} xAxisLabel="Height (cm)" yAxisLabel="Weight (kg)" ariaLabel="Height and weight" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Scatter"
            description="Each point sits at its x and y value. Hover a point, or focus the chart and use the arrow keys, to read it. Click a legend item to hide that series."
        >
            <div style={chartFrameStyle}>
                <ScatterChart series={bodySeries} xAxisLabel="Height (cm)" yAxisLabel="Weight (kg)" ariaLabel="Height and weight" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
