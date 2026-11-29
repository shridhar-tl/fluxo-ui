import React, { useMemo, useState } from 'react';

import { DetailsViewIcon, DownloadIcon, GridIcon, SearchIcon, TrashIcon, UserIcon } from '../../../assets/icons';
import { Button, Dropdown, TextInput, Toolbar } from '../../../components';
import type { ToolbarItem, ToolbarToggleOption } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { statusOptions } from './toolbar-story-data';

const viewOptions: ToolbarToggleOption[] = [
    { value: 'list', label: 'List view', icon: DetailsViewIcon },
    { value: 'grid', label: 'Grid view', icon: GridIcon },
];

const code = `const items: ToolbarItem[] = [
  {
    id: 'search',
    type: 'custom',
    pinned: true,
    render: () => (
      <TextInput value={query} onChange={(e) => setQuery(e.value)} placeholder="Search members" leftIcon={<SearchIcon />} aria-label="Search members" />
    ),
  },
  {
    id: 'status',
    type: 'custom',
    render: () => <Dropdown options={statusOptions} value={status} onChange={(e) => setStatus(e.value)} ariaLabel="Status" />,
    overflowEntries: statusOptions.map((option) => ({
      id: option.value,
      label: option.label,
      type: 'radio',
      checked: status === option.value,
      onSelect: () => setStatus(option.value),
    })),
  },
  { id: 'view', type: 'toggle-group', label: 'View', options: viewOptions, value: view, onValueChange: (next: string | null) => next && setView(next) },
  { id: 'spacer', type: 'spacer' },
  { id: 'count', type: 'text', text: \`\${selected} selected\` },
  { id: 'assign', label: 'Assign', icon: UserIcon, disabled: selected === 0, onClick: assign },
  { id: 'export', label: 'Export', icon: DownloadIcon, disabled: selected === 0, onClick: exportRows },
  { id: 'delete', label: 'Delete', icon: TrashIcon, variant: 'danger', disabled: selected === 0, onClick: remove },
];

<Toolbar ariaLabel="Members" items={items} overflow="menu" />`;

const CustomControls: React.FC = () => {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');
    const [view, setView] = useState('list');
    const [selected, setSelected] = useState(3);
    const [lastAction, setLastAction] = useState('None yet');

    const items = useMemo<ToolbarItem[]>(
        () => [
            {
                id: 'search',
                type: 'custom',
                pinned: true,
                render: () => (
                    <TextInput
                        value={query}
                        onChange={(event) => setQuery(event.value)}
                        placeholder="Search members"
                        leftIcon={<SearchIcon />}
                        aria-label="Search members"
                        clearable
                        onClear={() => setQuery('')}
                    />
                ),
            },
            {
                id: 'status',
                type: 'custom',
                render: () => <Dropdown options={statusOptions} value={status} onChange={(event) => setStatus(event.value as string)} ariaLabel="Status" />,
                overflowEntries: statusOptions.map((option) => ({
                    id: `status-${option.value}`,
                    label: option.label,
                    type: 'radio' as const,
                    checked: status === option.value,
                    onSelect: () => setStatus(option.value),
                })),
            },
            { id: 'view', type: 'toggle-group', label: 'View', options: viewOptions, value: view, onValueChange: (next: string | null) => next && setView(next) },
            { id: 'spacer', type: 'spacer' },
            { id: 'count', type: 'text', text: `${selected} selected` },
            {
                id: 'assign',
                label: 'Assign',
                icon: UserIcon,
                disabled: selected === 0,
                onClick: () => setLastAction(`Assigned ${selected} members`),
            },
            {
                id: 'export',
                label: 'Export',
                icon: DownloadIcon,
                disabled: selected === 0,
                onClick: () => setLastAction(`Exported ${selected} members`),
            },
            {
                id: 'delete',
                label: 'Delete',
                icon: TrashIcon,
                variant: 'danger',
                disabled: selected === 0,
                onClick: () => {
                    setLastAction(`Deleted ${selected} members`);
                    setSelected(0);
                },
            },
        ],
        [query, status, view, selected],
    );

    return (
        <>
            <ComponentDemo
                title="Custom controls"
                description="Put inputs, dropdowns or any other control into the toolbar with custom items. Arrow keys move into them, and text inputs keep the arrow keys for editing. Give a custom item overflowEntries so it can move into the overflow menu."
            >
                <div style={stackStyle}>
                    <Toolbar ariaLabel="Members" items={items} overflow="menu" appearance="filled" />
                    <div style={readoutStyle}>
                        Search: {query || '—'} · Status: {status} · View: {view} · Last action: {lastAction}
                    </div>
                    {selected === 0 && (
                        <div>
                            <Button label="Select 3 members again" size="sm" variant="primary" layout="outlined" onClick={() => setSelected(3)} />
                        </div>
                    )}
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default CustomControls;
