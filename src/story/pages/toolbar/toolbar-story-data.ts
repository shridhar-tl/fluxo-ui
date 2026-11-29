import type React from 'react';

import { AlignCenterIcon, AlignJustifyIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, StrikethroughIcon, UnderlineIcon } from '../../../assets/icons';
import type { ToolbarAppearance, ToolbarOverflow, ToolbarSize, ToolbarToggleOption } from '../../../components';

export const alignOptions: ToolbarToggleOption[] = [
    { value: 'left', label: 'Align left', icon: AlignLeftIcon, shortcut: 'Ctrl+Shift+L' },
    { value: 'center', label: 'Align center', icon: AlignCenterIcon, shortcut: 'Ctrl+Shift+E' },
    { value: 'right', label: 'Align right', icon: AlignRightIcon, shortcut: 'Ctrl+Shift+R' },
    { value: 'justify', label: 'Justify', icon: AlignJustifyIcon, shortcut: 'Ctrl+Shift+J' },
];

export const markOptions: ToolbarToggleOption[] = [
    { value: 'bold', label: 'Bold', icon: BoldIcon, shortcut: 'Ctrl+B' },
    { value: 'italic', label: 'Italic', icon: ItalicIcon, shortcut: 'Ctrl+I' },
    { value: 'underline', label: 'Underline', icon: UnderlineIcon, shortcut: 'Ctrl+U' },
    { value: 'strike', label: 'Strikethrough', icon: StrikethroughIcon },
];

export const appearanceItems: { label: string; value: ToolbarAppearance; description: string }[] = [
    { label: 'Outlined', value: 'outlined', description: 'Bordered surface for page and panel headers' },
    { label: 'Filled', value: 'filled', description: 'Subtle background that sits inside cards' },
    { label: 'Elevated', value: 'elevated', description: 'Raised surface with a shadow' },
    { label: 'Floating', value: 'floating', description: 'Rounded pill for overlays and canvases' },
    { label: 'Plain', value: 'plain', description: 'No surface, only the controls' },
];

export const sizeItems: { label: string; value: ToolbarSize }[] = [
    { label: 'Small', value: 'sm' },
    { label: 'Medium', value: 'md' },
    { label: 'Large', value: 'lg' },
];

export const overflowItems: { label: string; value: ToolbarOverflow }[] = [
    { label: 'Menu', value: 'menu' },
    { label: 'Scroll', value: 'scroll' },
    { label: 'Wrap', value: 'wrap' },
];

export const statusOptions = [
    { label: 'All statuses', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Invited', value: 'invited' },
    { label: 'Suspended', value: 'suspended' },
];

export const demoCanvasStyle: React.CSSProperties = {
    flex: '1 1 16rem',
    minHeight: '16rem',
    borderRadius: '0.75rem',
    border: '1px dashed var(--eui-border)',
    background: 'var(--eui-bg-subtle)',
    color: 'var(--eui-text-muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.875rem',
    textAlign: 'center',
    padding: '1rem',
};
