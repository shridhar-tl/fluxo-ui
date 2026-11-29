import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapLabelPosition } from '../../../charts';
import { InputSwitch, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { departmentBudget, formatThousandsCurrency, labelPositionOptions } from './treemap-story-data';

const switchRowStyle: React.CSSProperties = { ...rowStyle, gap: '1.25rem' };

const LabelsAndFormatting: React.FC = () => {
    const [position, setPosition] = useState<TreemapLabelPosition>('top-left');
    const [fitLabels, setFitLabels] = useState(false);
    const [showValues, setShowValues] = useState(true);
    const [showPercent, setShowPercent] = useState(true);
    const [showRemainder, setShowRemainder] = useState(true);

    const code = `const budget = [
    {
        id: 'eng',
        label: 'Engineering',
        value: 5200,
        children: [
            { id: 'eng-salaries', label: 'Salaries', value: 3100 },
            { id: 'eng-cloud', label: 'Cloud', value: 900 },
            { id: 'eng-tools', label: 'Tools', value: 340 },
        ],
    },
];

<Treemap
    data={budget}
    labelPosition="${position}"
    fitLabels={${fitLabels}}
    showValues={${showValues}}
    showPercent={${showPercent}}
    showRemainder={${showRemainder}}
    remainderLabel="Unallocated"
    formatValue={(v) => \`$\${(v / 1000).toFixed(1)}M\`}
/>`;

    return (
        <>
            <ComponentDemo
                title="Labels, values and unallocated space"
                description="Labels appear only where they fit and are clamped to two lines. Each department sets its own budget; showRemainder draws the part not yet allocated to a line item as a hatched tile."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Label</span>
                        <SelectButton
                            items={labelPositionOptions}
                            value={position}
                            onChange={(event) => setPosition(event.value as TreemapLabelPosition)}
                            ariaLabel="Label position"
                        />
                    </div>
                    <div style={switchRowStyle}>
                        <InputSwitch checked={fitLabels} onChange={(event) => setFitLabels(event.value)} label="Scale labels" />
                        <InputSwitch checked={showValues} onChange={(event) => setShowValues(event.value)} label="Values" />
                        <InputSwitch checked={showPercent} onChange={(event) => setShowPercent(event.value)} label="Percent" />
                        <InputSwitch checked={showRemainder} onChange={(event) => setShowRemainder(event.value)} label="Unallocated" />
                    </div>
                    <Treemap
                        data={departmentBudget}
                        labelPosition={position}
                        fitLabels={fitLabels}
                        showValues={showValues}
                        showPercent={showPercent}
                        showRemainder={showRemainder}
                        remainderLabel="Unallocated"
                        formatValue={formatThousandsCurrency}
                        valueLabel="Budget"
                        rootLabel="Company budget"
                        appearance="gradient"
                        size="lg"
                        height={400}
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LabelsAndFormatting;
