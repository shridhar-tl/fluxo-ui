import React, { useCallback, useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapNodeInfo, TreemapSelectionMode } from '../../../charts';
import { Button, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { formatBillions, formatSignedPercent, marketSectors } from './treemap-story-data';

const selectionOptions: { label: string; value: TreemapSelectionMode }[] = [
    { label: 'Multiple', value: 'multiple' },
    { label: 'Single', value: 'single' },
    { label: 'None', value: 'none' },
];

const tooltipStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.125rem' };

const renderTooltip = (info: TreemapNodeInfo) => (
    <div style={tooltipStyle}>
        <strong>{info.label}</strong>
        <span>{info.path.slice(0, -1).join(' › ') || 'Sector'}</span>
        <span>Market cap {formatBillions(info.value)}</span>
        {info.colorValue !== null && <span>Today {formatSignedPercent(info.colorValue)}</span>}
    </div>
);

const code = `const [selected, setSelected] = useState<string[]>([]);

<Treemap
    data={sectors}
    drillDown={false}
    selectionMode="multiple"
    selectedIds={selected}
    onSelectionChange={(ids) => setSelected(ids)}
    onNodeHover={(info) => setHovered(info?.label ?? null)}
    onNodeClick={(info) => log(\`Clicked \${info.label}\`)}
    renderTooltip={(info) => <strong>{info.label}</strong>}
    colorMode="diverging"
/>`;

const Interactive: React.FC = () => {
    const [mode, setMode] = useState<TreemapSelectionMode>('multiple');
    const [selected, setSelected] = useState<string[]>(['aurora', 'ledger']);
    const [selectedLabels, setSelectedLabels] = useState<string[]>(['Aurora Systems', 'Ledger Pay']);
    const [hovered, setHovered] = useState<string | null>(null);
    const [lastClick, setLastClick] = useState<string | null>(null);

    const handleSelection = useCallback((ids: string[], nodes: TreemapNodeInfo[]) => {
        setSelected(ids);
        setSelectedLabels(nodes.map((node) => node.label));
    }, []);

    const handleHover = useCallback((info: TreemapNodeInfo | null) => setHovered(info ? info.label : null), []);

    const changeMode = (next: TreemapSelectionMode) => {
        setMode(next);
        setSelected([]);
        setSelectedLabels([]);
    };

    return (
        <>
            <ComponentDemo
                title="Selection, events and custom tooltips"
                description="Click, Enter or Space selects a company. Arrow keys move between tiles at the same level, Escape moves up to the sector, and Enter on a sector moves into it."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Selection</span>
                        <SelectButton items={selectionOptions} value={mode} onChange={(event) => changeMode(event.value as TreemapSelectionMode)} ariaLabel="Selection mode" />
                    </div>
                    <Treemap
                        data={marketSectors}
                        drillDown={false}
                        selectionMode={mode}
                        selectedIds={selected}
                        onSelectionChange={handleSelection}
                        onNodeHover={handleHover}
                        onNodeClick={(info) => setLastClick(info.label)}
                        renderTooltip={renderTooltip}
                        colorMode="diverging"
                        formatValue={formatBillions}
                        formatColorValue={formatSignedPercent}
                        colorValueLabel="Today"
                        valueLabel="Market cap"
                        rootLabel="Market"
                        appearance="outline"
                        height={400}
                    />
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={readoutStyle}>
                            Selected: <strong style={{ color: 'var(--eui-text)' }}>{selectedLabels.length ? selectedLabels.join(', ') : 'nothing'}</strong>
                        </div>
                        <div style={readoutStyle}>
                            Hovering: <strong style={{ color: 'var(--eui-text)' }}>{hovered ?? '—'}</strong> · Last click:{' '}
                            <strong style={{ color: 'var(--eui-text)' }}>{lastClick ?? '—'}</strong>
                        </div>
                        <div style={rowStyle}>
                            <Button
                                label="Clear selection"
                                size="sm"
                                layout="outlined"
                                disabled={selected.length === 0}
                                onClick={() => {
                                    setSelected([]);
                                    setSelectedLabels([]);
                                }}
                            />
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

export default Interactive;
