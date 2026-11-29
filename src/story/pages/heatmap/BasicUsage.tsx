import React from 'react';

import { Heatmap } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { hours, weekdays, weeklyActivity } from './heatmap-story-data';

const code = `import { Heatmap } from 'fluxo-ui/charts';

<Heatmap
    data={activity}
    xLabels={['12a', '1a', '2a', /* ... */ '11p']}
    yLabels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
    xLabelInterval={3}
    valueLabel="sessions"
/>`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo title="Weekly Activity" description="Rows of values with row and column labels. Hover a cell or focus the grid and use the arrow keys to inspect values.">
            <div style={{ width: '100%' }}>
                <Heatmap data={weeklyActivity} xLabels={hours} yLabels={weekdays} xLabelInterval={3} valueLabel="sessions" legendTitle="Sessions" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
