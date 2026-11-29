import React, { useState } from 'react';

import { CircleIcon, EditIcon, HighlightIcon, ImageIcon, RedoIcon, SquareIcon, TextColorIcon, UndoIcon } from '../../../assets/icons';
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup } from '../../../components';
import type { ToolbarToggleOption } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { demoCanvasStyle } from './toolbar-story-data';

const toolOptions: ToolbarToggleOption[] = [
    { value: 'pen', label: 'Pen', icon: EditIcon, shortcut: 'P' },
    { value: 'highlighter', label: 'Highlighter', icon: HighlightIcon, shortcut: 'H' },
    { value: 'rectangle', label: 'Rectangle', icon: SquareIcon, shortcut: 'R' },
    { value: 'ellipse', label: 'Ellipse', icon: CircleIcon, shortcut: 'O' },
    { value: 'text', label: 'Text', icon: TextColorIcon, shortcut: 'T' },
    { value: 'image', label: 'Image', icon: ImageIcon, shortcut: 'I' },
];

const code = `<Toolbar orientation="vertical" appearance="floating" ariaLabel="Drawing tools">
  <ToolbarToggleGroup label="Tool" options={toolOptions} value={tool} onValueChange={setTool} />
  <ToolbarSeparator />
  <ToolbarButton label="Undo" icon={UndoIcon} shortcut="Ctrl+Z" onClick={undo} />
  <ToolbarButton label="Redo" icon={RedoIcon} shortcut="Ctrl+Y" onClick={redo} />
</Toolbar>`;

const Vertical: React.FC = () => {
    const [tool, setTool] = useState<string | null>('pen');
    const [history, setHistory] = useState(0);
    const activeTool = toolOptions.find((option) => option.value === tool);

    return (
        <>
            <ComponentDemo
                title="Vertical toolbar"
                description="Use the vertical orientation for side rails on canvases and editors. Up and Down arrows move focus; separators turn horizontal."
            >
                <div style={{ display: 'flex', gap: '1rem', width: '100%', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <Toolbar orientation="vertical" appearance="floating" ariaLabel="Drawing tools">
                        <ToolbarToggleGroup label="Tool" options={toolOptions} value={tool} onValueChange={setTool} />
                        <ToolbarSeparator />
                        <ToolbarButton label="Undo" icon={UndoIcon} shortcut="Ctrl+Z" onClick={() => setHistory((value) => value - 1)} />
                        <ToolbarButton label="Redo" icon={RedoIcon} shortcut="Ctrl+Y" onClick={() => setHistory((value) => value + 1)} />
                    </Toolbar>
                    <div style={demoCanvasStyle} aria-live="polite">
                        {activeTool ? `${activeTool.label} selected` : 'No tool selected'} · History position {history}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Vertical;
