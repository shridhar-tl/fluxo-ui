import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapNode } from '../../../charts';
import { Button, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { deepTree, duplicateIds, invalidValues, longLabels, longTail } from './treemap-story-data';

type CaseKey = 'long-tail' | 'invalid' | 'labels' | 'duplicates' | 'deep' | 'single' | 'empty';

interface EdgeCase {
    label: string;
    value: CaseKey;
    description: string;
    data: TreemapNode[];
}

const singleNode: TreemapNode[] = [{ id: 'only', label: 'The only item', value: 42 }];

const cases: EdgeCase[] = [
    { label: 'Long tail', value: 'long-tail', description: 'Small items below the threshold are combined into one "Other" tile. Click it to see them.', data: longTail },
    {
        label: 'Invalid values',
        value: 'invalid',
        description: 'Zero, negative, NaN, Infinity and null values are left out, as are groups with nothing to draw. Only the three valid items remain.',
        data: invalidValues,
    },
    { label: 'Long labels', value: 'labels', description: 'Labels wrap to two lines and end with an ellipsis. The full text is always in the tooltip and screen reader label.', data: longLabels },
    { label: 'Duplicate ids', value: 'duplicates', description: 'Repeated or missing ids get unique keys, so every item still renders and animates on its own.', data: duplicateIds },
    { label: 'Deep tree', value: 'deep', description: 'Seven nested levels. Groups without room for their children are drawn as one tile you can drill into.', data: deepTree },
    { label: 'Single item', value: 'single', description: 'One item fills the whole area.', data: singleNode },
    { label: 'Empty', value: 'empty', description: 'With nothing to draw, the empty message is shown.', data: [] },
];

const caseOptions = cases.map(({ label, value }) => ({ label, value }));

const code = `<Treemap
    data={categories}
    othersThreshold={0.03}
    othersLabel="Other categories"
    emptyMessage="No sales in this period"
    loading={isLoading}
/>`;

const EdgeCases: React.FC = () => {
    const [caseKey, setCaseKey] = useState<CaseKey>('long-tail');
    const [threshold, setThreshold] = useState(3);
    const [loading, setLoading] = useState(false);
    const active = cases.find((entry) => entry.value === caseKey) ?? cases[0];

    return (
        <>
            <ComponentDemo title="Edge cases" description="Messy data and empty states the treemap handles without extra code.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Data</span>
                        <SelectButton items={caseOptions} value={caseKey} onChange={(event) => setCaseKey(event.value as CaseKey)} ariaLabel="Edge case" />
                    </div>
                    {caseKey === 'long-tail' && (
                        <div style={{ ...rowStyle, flexWrap: 'nowrap' }}>
                            <span style={rowLabelStyle}>Threshold</span>
                            <div style={{ flex: 1, maxWidth: '20rem' }}>
                                <Slider value={threshold} min={0} max={10} step={1} onChange={(value) => setThreshold(Array.isArray(value) ? value[0] : value)} ariaLabel="Others threshold in percent" />
                            </div>
                            <span style={{ color: 'var(--eui-text)', fontSize: '0.875rem', minWidth: '2.5rem' }}>{threshold}%</span>
                        </div>
                    )}
                    <Treemap
                        key={caseKey}
                        data={active.data}
                        othersThreshold={caseKey === 'long-tail' ? threshold / 100 : 0}
                        othersLabel="Other categories"
                        emptyMessage="No sales in this period"
                        loading={loading}
                        display={caseKey === 'deep' ? 'nested' : 'leaves'}
                        height={340}
                        rootLabel={active.label}
                    />
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={readoutStyle}>{active.description}</div>
                        <div style={rowStyle}>
                            <Button label={loading ? 'Show data' : 'Show loading state'} size="sm" layout="outlined" onClick={() => setLoading((prev) => !prev)} />
                        </div>
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default EdgeCases;
