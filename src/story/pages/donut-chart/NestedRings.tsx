import React from 'react';

import { DonutChart } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { salesData, wideFrameStyle } from './donut-chart-story-data';

const code = `const sales = [
    {
        key: 'hardware',
        label: 'Hardware',
        value: 540,
        children: [
            { key: 'laptops', label: 'Laptops', value: 300 },
            { key: 'phones', label: 'Phones', value: 160 },
            { key: 'tablets', label: 'Tablets', value: 80 },
        ],
    },
    { key: 'software', label: 'Software', value: 320, children: [/* ... */] },
    { key: 'services', label: 'Services', value: 140, children: [/* ... */] },
];

<DonutChart data={sales} labelContent="label" cornerRadius={3} padAngle={1.5} ariaLabel="Sales by category and product" />`;

const formatThousands = (value: number) => `$${value}K`;

const NestedRings: React.FC = () => (
    <>
        <ComponentDemo
            title="Two-Level Breakdown"
            description="Give a slice children to break it down in an outer ring. Children take shades of their parent's color unless they set their own. Use Left / Right to move along a ring, Up to step out to a slice's children and Down to step back in."
        >
            <div style={wideFrameStyle}>
                <DonutChart
                    data={salesData}
                    labelContent="label"
                    cornerRadius={3}
                    padAngle={1.5}
                    height={340}
                    formatValue={formatThousands}
                    ariaLabel="Sales by category and product, in thousands of dollars"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default NestedRings;
