import React, { useMemo, useState } from 'react';

import {
    CopyIcon,
    DownloadIcon,
    ImageIcon,
    LinkIcon,
    PrintIcon,
    RedoIcon,
    SaveIcon,
    ShareIcon,
    TableIcon,
    UndoIcon,
} from '../../../assets/icons';
import { SelectButton, Slider, Toolbar } from '../../../components';
import type { ToolbarItem, ToolbarOverflow } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { alignOptions, markOptions, overflowItems } from './toolbar-story-data';

const Overflow: React.FC = () => {
    const [width, setWidth] = useState(60);
    const [overflow, setOverflow] = useState<ToolbarOverflow>('menu');
    const [marks, setMarks] = useState<string[]>([]);
    const [align, setAlign] = useState<string | null>('left');
    const [spellcheck, setSpellcheck] = useState(true);
    const [lastAction, setLastAction] = useState('None yet');

    const items = useMemo<ToolbarItem[]>(
        () => [
            { id: 'save', label: 'Save', icon: SaveIcon, shortcut: 'Ctrl+S', pinned: true, onClick: () => setLastAction('Save') },
            { id: 'undo', label: 'Undo', icon: UndoIcon, shortcut: 'Ctrl+Z', onClick: () => setLastAction('Undo') },
            { id: 'redo', label: 'Redo', icon: RedoIcon, shortcut: 'Ctrl+Y', onClick: () => setLastAction('Redo') },
            { id: 'sep-1', type: 'separator' },
            { id: 'marks', type: 'toggle-group', selection: 'multiple', label: 'Text style', options: markOptions, value: marks, onValueChange: setMarks },
            { id: 'sep-2', type: 'separator' },
            { id: 'align', type: 'toggle-group', label: 'Alignment', options: alignOptions, value: align, onValueChange: setAlign },
            { id: 'sep-3', type: 'separator' },
            {
                id: 'insert',
                type: 'menu',
                label: 'Insert',
                showLabel: true,
                entries: [
                    { id: 'link', label: 'Link', icon: LinkIcon, shortcut: 'Ctrl+K', onSelect: () => setLastAction('Insert link') },
                    { id: 'image', label: 'Image', icon: ImageIcon, onSelect: () => setLastAction('Insert image') },
                    { id: 'table', label: 'Table', icon: TableIcon, onSelect: () => setLastAction('Insert table') },
                ],
            },
            { id: 'spellcheck', type: 'toggle', label: 'Spell check', showLabel: true, pressed: spellcheck, onPressedChange: setSpellcheck },
            { id: 'spacer', type: 'spacer' },
            { id: 'copy', label: 'Copy link', icon: CopyIcon, onClick: () => setLastAction('Copy link') },
            { id: 'print', label: 'Print', icon: PrintIcon, shortcut: 'Ctrl+P', onClick: () => setLastAction('Print') },
            { id: 'download', label: 'Download', icon: DownloadIcon, onClick: () => setLastAction('Download') },
            { id: 'share', label: 'Share', icon: ShareIcon, variant: 'primary', showLabel: true, pinned: true, onClick: () => setLastAction('Share') },
        ],
        [marks, align, spellcheck],
    );

    const code = `import { Toolbar } from 'fluxo-ui';
import type { ToolbarItem } from 'fluxo-ui';

const items: ToolbarItem[] = [
  { id: 'save', label: 'Save', icon: SaveIcon, shortcut: 'Ctrl+S', pinned: true, onClick: save },
  { id: 'undo', label: 'Undo', icon: UndoIcon, onClick: undo },
  { id: 'sep-1', type: 'separator' },
  { id: 'marks', type: 'toggle-group', selection: 'multiple', label: 'Text style', options: markOptions, value: marks, onValueChange: setMarks },
  { id: 'align', type: 'toggle-group', label: 'Alignment', options: alignOptions, value: align, onValueChange: setAlign },
  { id: 'insert', type: 'menu', label: 'Insert', showLabel: true, entries: insertEntries },
  { id: 'spellcheck', type: 'toggle', label: 'Spell check', showLabel: true, pressed: spellcheck, onPressedChange: setSpellcheck },
  { id: 'spacer', type: 'spacer' },
  { id: 'share', label: 'Share', icon: ShareIcon, variant: 'primary', showLabel: true, pinned: true, onClick: share },
];

<Toolbar ariaLabel="Document" items={items} overflow="${overflow}" />`;

    return (
        <>
            <ComponentDemo
                title="Items and overflow"
                description="Describe the toolbar with an items array. In menu mode, items that do not fit move into a More actions menu, where toggles and toggle groups become checkable entries. Pinned items always stay visible."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Overflow</span>
                        <SelectButton items={overflowItems} value={overflow} onChange={(event) => setOverflow(event.value as ToolbarOverflow)} ariaLabel="Overflow mode" />
                    </div>
                    <div style={rowStyle}>
                        <span style={{ ...rowLabelStyle, minWidth: '7.5rem', fontVariantNumeric: 'tabular-nums' }}>Width {width.toFixed(2)}%</span>
                        <div style={{ flex: '1 1 12rem', maxWidth: '24rem' }}>
                            <Slider value={width} min={25} max={100} step={5} ariaLabel="Toolbar width" onChange={(value) => setWidth(Math.round((value as number) * 100) / 100)} />
                        </div>
                    </div>
                    <div style={{ width: `${width}%`, transition: 'width 0.2s ease' }}>
                        <Toolbar ariaLabel="Document" items={items} overflow={overflow} />
                    </div>
                    <div style={readoutStyle}>
                        Styles: {marks.length ? marks.join(', ') : 'none'} · Alignment: {align ?? 'none'} · Spell check: {spellcheck ? 'on' : 'off'} · Last action: {lastAction}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Overflow;
