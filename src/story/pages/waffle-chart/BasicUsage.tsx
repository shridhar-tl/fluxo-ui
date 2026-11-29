import React from 'react';

import { WaffleChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { trafficSources } from './waffle-story-data';

const code = `import { WaffleChart } from 'fluxo-ui/charts';

<WaffleChart
    title="Traffic sources"
    data={[
        { label: 'Organic search', value: 46 },
        { label: 'Direct', value: 24 },
        { label: 'Referral', value: 17 },
        { label: 'Social', value: 13 },
    ]}
/>

<WaffleChart value={64} max={100} label="Completed" color="success" headline="64%" />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo title="Part-to-Whole at a Glance" description="Each cell is one percent of the whole. Hover, tap or focus a cell to inspect its segment.">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2.5rem', width: '100%', justifyContent: 'center' }}>
                <WaffleChart title="Traffic sources" data={trafficSources} valueLabel="Traffic" />
                <WaffleChart title="Onboarding completed" value={64} max={100} label="Completed" color="success" headline="64%" />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
