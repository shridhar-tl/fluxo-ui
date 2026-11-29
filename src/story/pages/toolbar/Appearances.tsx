import React, { useState } from 'react';

import { CopyIcon, FilterIcon, RefreshIcon, SearchIcon, SettingsIcon, TrashIcon } from '../../../assets/icons';
import { SelectButton, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer } from '../../../components';
import type { ToolbarSize } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { appearanceItems, sizeItems } from './toolbar-story-data';

const captionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.8125rem', marginBottom: '0.375rem' };

const Appearances: React.FC = () => {
    const [size, setSize] = useState<ToolbarSize>('md');

    const code = `<Toolbar appearance="outlined" size="${size}" ariaLabel="Actions">…</Toolbar>
<Toolbar appearance="filled" size="${size}" ariaLabel="Actions">…</Toolbar>
<Toolbar appearance="elevated" size="${size}" ariaLabel="Actions">…</Toolbar>
<Toolbar appearance="floating" size="${size}" fullWidth={false} ariaLabel="Actions">…</Toolbar>
<Toolbar appearance="plain" size="${size}" ariaLabel="Actions">…</Toolbar>`;

    return (
        <>
            <ComponentDemo title="Appearances and sizes" description="Five surfaces and three sizes. Floating toolbars size to their content with fullWidth={false}.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Size</span>
                        <SelectButton items={sizeItems} value={size} onChange={(event) => setSize(event.value as ToolbarSize)} ariaLabel="Toolbar size" />
                    </div>
                    {appearanceItems.map((appearance) => (
                        <div key={appearance.value}>
                            <div style={captionStyle}>
                                <strong style={{ color: 'var(--eui-text)' }}>{appearance.label}</strong> — {appearance.description}
                            </div>
                            <Toolbar
                                appearance={appearance.value}
                                size={size}
                                fullWidth={appearance.value !== 'floating'}
                                ariaLabel={`${appearance.label} toolbar`}
                            >
                                <ToolbarButton label="Search" icon={SearchIcon} />
                                <ToolbarButton label="Filter" icon={FilterIcon} showLabel />
                                <ToolbarButton label="Refresh" icon={RefreshIcon} />
                                <ToolbarSeparator />
                                <ToolbarButton label="Duplicate" icon={CopyIcon} />
                                <ToolbarButton label="Delete" icon={TrashIcon} variant="danger" />
                                {appearance.value !== 'floating' && <ToolbarSpacer />}
                                <ToolbarButton label="Settings" icon={SettingsIcon} />
                            </Toolbar>
                        </div>
                    ))}
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Appearances;
