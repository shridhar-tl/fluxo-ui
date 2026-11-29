import React from 'react';

import { WaffleChart } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { groupStyle, progressCards } from './waffle-story-data';

const code = `<WaffleChart
    title="Storage used"
    headline="82%"
    caption="418 GB of 512 GB"
    value={418}
    max={512}
    label="Used"
    color="warning"
    shape="circle"
    width="100%"
/>`;

const ProgressCards: React.FC = () => (
    <>
        <ComponentDemo title="Progress & KPI Cards" description="Pass value and max to draw a single measure. The empty cells show what is left.">
            <div style={groupStyle}>
                {progressCards.map((card) => (
                    <Card key={card.id} padding="md">
                        <WaffleChart
                            title={card.title}
                            headline={`${Math.round((card.value / card.max) * 100)}%`}
                            caption={`${card.value} ${card.suffix}`}
                            value={card.value}
                            max={card.max}
                            label="Used"
                            color={card.color}
                            shape="circle"
                            cellGap={3}
                            width="100%"
                        />
                    </Card>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ProgressCards;
