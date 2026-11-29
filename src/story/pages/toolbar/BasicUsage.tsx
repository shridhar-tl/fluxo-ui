import React, { useState } from 'react';

import { ListOlIcon, ListUlIcon, RedoIcon, UndoIcon } from '../../../assets/icons';
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarMenuButton, ToolbarSeparator, ToolbarToggleGroup } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { alignOptions, markOptions } from './toolbar-story-data';

const code = `import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarMenuButton, ToolbarSeparator, ToolbarToggleGroup } from 'fluxo-ui';
import { ListOlIcon, ListUlIcon, RedoIcon, UndoIcon } from 'fluxo-ui/icons';

const [marks, setMarks] = useState<string[]>(['bold']);
const [align, setAlign] = useState<string | null>('left');

<Toolbar ariaLabel="Text formatting">
  <ToolbarGroup label="History">
    <ToolbarButton label="Undo" icon={UndoIcon} shortcut="Ctrl+Z" onClick={undo} />
    <ToolbarButton label="Redo" icon={RedoIcon} shortcut="Ctrl+Y" onClick={redo} />
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarToggleGroup selection="multiple" label="Text style" options={markOptions} value={marks} onValueChange={setMarks} />
  <ToolbarSeparator />
  <ToolbarToggleGroup label="Alignment" options={alignOptions} value={align} onValueChange={setAlign} />
  <ToolbarSeparator />
  <ToolbarMenuButton
    label="Lists"
    icon={ListUlIcon}
    showLabel
    entries={[
      { id: 'bulleted', label: 'Bulleted list', icon: ListUlIcon, onSelect: () => insertList('bulleted') },
      { id: 'numbered', label: 'Numbered list', icon: ListOlIcon, onSelect: () => insertList('numbered') },
    ]}
  />
</Toolbar>`;

const BasicUsage: React.FC = () => {
    const [marks, setMarks] = useState<string[]>(['bold']);
    const [align, setAlign] = useState<string | null>('left');
    const [lastAction, setLastAction] = useState('None yet');

    return (
        <>
            <ComponentDemo
                title="Compose with children"
                description="Group related buttons, divide groups with separators and use toggle groups for formatting. Tab moves into the toolbar once; arrow keys move between controls."
            >
                <div style={stackStyle}>
                    <Toolbar ariaLabel="Text formatting">
                        <ToolbarGroup label="History">
                            <ToolbarButton label="Undo" icon={UndoIcon} shortcut="Ctrl+Z" onClick={() => setLastAction('Undo')} />
                            <ToolbarButton label="Redo" icon={RedoIcon} shortcut="Ctrl+Y" onClick={() => setLastAction('Redo')} />
                        </ToolbarGroup>
                        <ToolbarSeparator />
                        <ToolbarToggleGroup selection="multiple" label="Text style" options={markOptions} value={marks} onValueChange={setMarks} />
                        <ToolbarSeparator />
                        <ToolbarToggleGroup label="Alignment" options={alignOptions} value={align} onValueChange={setAlign} />
                        <ToolbarSeparator />
                        <ToolbarMenuButton
                            label="Lists"
                            icon={ListUlIcon}
                            showLabel
                            entries={[
                                { id: 'bulleted', label: 'Bulleted list', icon: ListUlIcon, onSelect: () => setLastAction('Bulleted list') },
                                { id: 'numbered', label: 'Numbered list', icon: ListOlIcon, onSelect: () => setLastAction('Numbered list') },
                            ]}
                        />
                    </Toolbar>
                    <div style={readoutStyle}>
                        Styles: {marks.length ? marks.join(', ') : 'none'} · Alignment: {align ?? 'none'} · Last action: {lastAction}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default BasicUsage;
