import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapDisplay } from '../../../charts';
import { InputSwitch, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { diskUsage, formatMegabytes } from './treemap-story-data';

const displayOptions: { label: string; value: TreemapDisplay }[] = [
    { label: 'Nested groups', value: 'nested' },
    { label: 'Leaves only', value: 'leaves' },
];

const depthOptions = [
    { label: '1 level', value: '1' },
    { label: '2 levels', value: '2' },
    { label: 'All', value: 'all' },
];

const NestedGroups: React.FC = () => {
    const [display, setDisplay] = useState<TreemapDisplay>('nested');
    const [depth, setDepth] = useState('all');
    const [headers, setHeaders] = useState(true);

    const maxDepth = depth === 'all' ? Infinity : Number(depth);

    const code = `<Treemap
    data={disk}
    display="${display}"${depth === 'all' ? '' : `\n    maxDepth={${depth}}`}
    groupHeader={${headers}}
    formatValue={formatMegabytes}
    height={440}
/>`;

    return (
        <>
            <ComponentDemo
                title="Hierarchy"
                description="Nested groups frame every folder with a header showing its total. Leaves only draws the deepest visible items, colored by top-level branch. maxDepth limits how many levels are drawn; deeper items become one tile you can drill into."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Display</span>
                        <SelectButton items={displayOptions} value={display} onChange={(event) => setDisplay(event.value as TreemapDisplay)} ariaLabel="Display mode" />
                    </div>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Depth</span>
                        <SelectButton items={depthOptions} value={depth} onChange={(event) => setDepth(event.value as string)} ariaLabel="Levels drawn" />
                    </div>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Headers</span>
                        <InputSwitch checked={headers} onChange={(event) => setHeaders(event.value)} ariaLabel="Show group headers" disabled={display === 'leaves'} />
                    </div>
                    <Treemap
                        data={diskUsage}
                        display={display}
                        maxDepth={maxDepth}
                        groupHeader={headers}
                        formatValue={formatMegabytes}
                        valueLabel="Size"
                        height={440}
                        rootLabel="Macintosh HD"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default NestedGroups;
