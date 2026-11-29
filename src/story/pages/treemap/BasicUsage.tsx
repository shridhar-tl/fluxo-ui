import React from 'react';

import { Treemap } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { browserShare } from './treemap-story-data';

const code = `import { Treemap } from 'fluxo-ui/charts';

const data = [
    { id: 'chrome', label: 'Chrome', value: 6480 },
    { id: 'safari', label: 'Safari', value: 1890 },
    { id: 'edge', label: 'Edge', value: 520 },
    { id: 'firefox', label: 'Firefox', value: 270 },
];

<Treemap data={data} height={320} valueLabel="Visits" showPercent />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Share of a whole"
            description="Each tile's area is proportional to its value. Hover, tap or tab into a tile to see its details; use the arrow keys to move between tiles."
        >
            <div style={{ width: '100%' }}>
                <Treemap data={browserShare} height={320} valueLabel="Visits" showPercent rootLabel="All browsers" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
