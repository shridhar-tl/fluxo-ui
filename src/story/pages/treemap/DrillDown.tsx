import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapNodeInfo } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { regionalSales } from './treemap-story-data';

const shortcuts: { id: string | null; label: string; path: string[] }[] = [
    { id: null, label: 'All regions', path: [] },
    { id: 'eu', label: 'Europe', path: ['Europe'] },
    { id: 'apac-jp', label: 'Japan', path: ['Asia Pacific', 'Japan'] },
];

const code = `const [rootId, setRootId] = useState<string | null>(null);

<Treemap
    data={sales}
    display="leaves"
    maxDepth={1}
    rootId={rootId}
    onDrillChange={(info) => setRootId(info ? info.id : null)}
    valueLabel="Units"
/>`;

const DrillDown: React.FC = () => {
    const [rootId, setRootId] = useState<string | null>(null);
    const [path, setPath] = useState<string[]>([]);

    const handleDrill = (info: TreemapNodeInfo | null) => {
        setRootId(info ? info.id : null);
        setPath(info ? info.path : []);
    };

    return (
        <>
            <ComponentDemo
                title="Zoom into a branch"
                description="One level is drawn at a time. Click a tile or press Enter to zoom in; use the breadcrumb, the back button, Backspace or Escape to zoom out. rootId is controlled here, so the buttons below can jump anywhere."
            >
                <div style={stackStyle}>
                    <Treemap
                        data={regionalSales}
                        display="leaves"
                        maxDepth={1}
                        rootId={rootId}
                        onDrillChange={handleDrill}
                        valueLabel="Units"
                        rootLabel="All regions"
                        appearance="rounded"
                        showPercent
                        labelPosition="center"
                        fitLabels
                        height={380}
                    />
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={rowStyle}>
                            {shortcuts.map((shortcut) => (
                                <Button
                                    key={shortcut.label}
                                    label={shortcut.label}
                                    size="sm"
                                    layout="outlined"
                                    variant={rootId === shortcut.id ? 'primary' : undefined}
                                    onClick={() => {
                                        setRootId(shortcut.id);
                                        setPath(shortcut.path);
                                    }}
                                />
                            ))}
                        </div>
                        <div style={readoutStyle} aria-live="polite">
                            Showing: <strong style={{ color: 'var(--eui-text)' }}>{path.length ? path.join(' › ') : 'All regions'}</strong>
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

export default DrillDown;
