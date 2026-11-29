import React, { useCallback, useState } from 'react';

import { Heatmap } from '../../../charts';
import type { HeatmapCellInfo, HeatmapSelectionMode } from '../../../charts';
import { Button, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { hours, weekdays, weeklyActivity } from './heatmap-story-data';

const selectionItems = [
    { value: 'multiple', label: 'Multiple' },
    { value: 'single', label: 'Single' },
    { value: 'none', label: 'None' },
];

const busyLabels: [string, string] = ['Quiet', 'Busy'];

const renderTooltip = (cell: HeatmapCellInfo) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: '0.6875rem', opacity: 0.8 }}>
            {cell.y} at {cell.x}
        </span>
        <strong>{cell.value === null ? 'No sessions' : `${cell.value} sessions`}</strong>
        <span style={{ fontSize: '0.6875rem', opacity: 0.8 }}>Level {cell.level + 1} of 5</span>
    </div>
);

const code = `const [selected, setSelected] = useState<string[]>([]);

<Heatmap
    data={activity}
    xLabels={hours}
    yLabels={weekdays}
    highlight="crosshair"
    selectionMode="multiple"
    selectedKeys={selected}
    onSelectionChange={(keys) => setSelected(keys)}
    onCellHover={setHovered}
    onCellClick={(cell) => console.log(cell)}
    renderTooltip={(cell) => <strong>{cell.value} sessions</strong>}
    legend="steps"
    steps={5}
/>`;

const Interactive: React.FC = () => {
    const [mode, setMode] = useState<HeatmapSelectionMode>('multiple');
    const [selected, setSelected] = useState<string[]>([]);
    const [selectedCells, setSelectedCells] = useState<HeatmapCellInfo[]>([]);
    const [hovered, setHovered] = useState<HeatmapCellInfo | null>(null);
    const [lastClick, setLastClick] = useState<HeatmapCellInfo | null>(null);

    const handleSelection = useCallback((keys: string[], cells: HeatmapCellInfo[]) => {
        setSelected(keys);
        setSelectedCells(cells);
    }, []);

    const handleClick = useCallback((cell: HeatmapCellInfo) => setLastClick(cell), []);

    const clearSelection = () => {
        setSelected([]);
        setSelectedCells([]);
    };

    const total = selectedCells.reduce((sum, cell) => sum + (cell.value ?? 0), 0);

    return (
        <>
            <ComponentDemo
                title="Selection, Events & Keyboard"
                description="Click cells or press Enter or Space to select. Arrow keys, Home, End, Page Up and Page Down move between cells, and Escape hides the tooltip."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Selection</span>
                        <SelectButton
                            items={selectionItems}
                            value={mode}
                            onChange={(event) => {
                                setMode(event.value as HeatmapSelectionMode);
                                clearSelection();
                            }}
                            ariaLabel="Selection mode"
                        />
                        <Button label="Clear selection" variant="secondary" size="sm" onClick={clearSelection} disabled={selected.length === 0} />
                    </div>
                    <Heatmap
                        data={weeklyActivity}
                        xLabels={hours}
                        yLabels={weekdays}
                        xLabelInterval={3}
                        highlight="crosshair"
                        selectionMode={mode}
                        selectedKeys={selected}
                        onSelectionChange={handleSelection}
                        onCellHover={setHovered}
                        onCellClick={handleClick}
                        renderTooltip={renderTooltip}
                        legend="steps"
                        steps={5}
                        scheme="info"
                        legendLabels={busyLabels}
                    />
                    <div style={readoutStyle} aria-live="polite">
                        {hovered ? `Hovering ${hovered.y} ${hovered.x}: ${hovered.value ?? 'no data'}` : 'Hover or focus a cell.'}
                        {lastClick ? ` · Last click ${lastClick.y} ${lastClick.x}` : ''}
                        {selected.length > 0 ? ` · ${selected.length} selected, ${total} sessions` : ''}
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
