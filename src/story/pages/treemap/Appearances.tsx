import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapSize } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { appearanceOptions, diskUsage, formatMegabytes, sizeOptions } from './treemap-story-data';

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
    gap: '1.25rem',
    width: '100%',
};

const captionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.8125rem', marginBottom: '0.5rem' };

const Appearances: React.FC = () => {
    const [size, setSize] = useState<TreemapSize>('md');

    const code = `<Treemap data={disk} appearance="flat" size="${size}" />
<Treemap data={disk} appearance="bordered" size="${size}" />
<Treemap data={disk} appearance="rounded" size="${size}" />
<Treemap data={disk} appearance="gradient" size="${size}" />
<Treemap data={disk} appearance="outline" size="${size}" />
<Treemap data={disk} appearance="glass" size="${size}" />`;

    return (
        <>
            <ComponentDemo title="Six appearances, three sizes" description="Every appearance reads its surface and text colors from the active theme, in light and dark mode.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Size</span>
                        <SelectButton items={sizeOptions} value={size} onChange={(event) => setSize(event.value as TreemapSize)} ariaLabel="Treemap size" />
                    </div>
                    <div style={gridStyle}>
                        {appearanceOptions.map((option) => (
                            <div key={option.value} style={{ minWidth: 0 }}>
                                <div style={captionStyle}>
                                    <strong style={{ color: 'var(--eui-text)' }}>{option.label}</strong> — {option.description}
                                </div>
                                <Treemap
                                    data={diskUsage}
                                    appearance={option.value}
                                    size={size}
                                    height={260}
                                    maxDepth={2}
                                    formatValue={formatMegabytes}
                                    rootLabel="Disk"
                                    ariaLabel={`${option.label} treemap of disk usage`}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Appearances;
