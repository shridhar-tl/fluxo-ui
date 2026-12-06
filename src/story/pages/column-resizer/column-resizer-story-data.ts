import type { CSSProperties } from 'react';

export interface StoryColumn {
    id: string;
    label: string;
}

export interface StoryIssue {
    key: string;
    summary: string;
    assignee: string;
    status: string;
}

export const storyColumns: StoryColumn[] = [
    { id: 'key', label: 'Key' },
    { id: 'summary', label: 'Summary' },
    { id: 'assignee', label: 'Assignee' },
    { id: 'status', label: 'Status' },
];

export const storyIssues: StoryIssue[] = [
    { key: 'APP-101', summary: 'Show the full summary of each issue in the dashboard tables', assignee: 'Priya Raman', status: 'In Progress' },
    { key: 'APP-102', summary: 'Remember column widths for every gadget', assignee: 'Daniel Okafor', status: 'To Do' },
    { key: 'APP-103', summary: 'Let users drag columns into a different order', assignee: 'Mei Tanaka', status: 'Done' },
];

export const cellStyle: CSSProperties = {
    padding: '6px 10px',
    borderBottom: '1px solid var(--eui-border-subtle)',
    color: 'var(--eui-text)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    boxSizing: 'border-box',
};

export const headerCellStyle: CSSProperties = {
    ...cellStyle,
    position: 'relative',
    textAlign: 'left',
    fontWeight: 600,
    background: 'var(--eui-bg-subtle)',
};
