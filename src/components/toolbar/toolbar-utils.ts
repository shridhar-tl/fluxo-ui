import type { ToolbarItem, ToolbarMenuEntry, ToolbarOrientation } from './toolbar-types';

export const focusAttribute = 'data-eui-toolbar-focus';
export const slotAttribute = 'data-eui-toolbar-control';
export const itemIdAttribute = 'data-eui-toolbar-id';

const tabbableSelector =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

const textEntryInputTypes = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number', 'date', 'time', 'datetime-local', 'month', 'week']);

export const isTextEntry = (node: EventTarget | null): boolean => {
    if (!(node instanceof HTMLElement)) return false;
    if (node.isContentEditable) return true;
    if (node instanceof HTMLTextAreaElement || node instanceof HTMLSelectElement) return true;
    if (node instanceof HTMLInputElement) return textEntryInputTypes.has(node.type);
    return false;
};

const isHiddenSlot = (node: HTMLElement): boolean => node.closest('.eui-toolbar-entry-overflowed') !== null;

export const getFocusTargets = (root: HTMLElement): HTMLElement[] => {
    const candidates = root.querySelectorAll<HTMLElement>(`[${focusAttribute}], [${slotAttribute}]`);
    const targets: HTMLElement[] = [];
    candidates.forEach((candidate) => {
        if (candidate.closest('[role="toolbar"]') !== root) return;
        if (isHiddenSlot(candidate)) return;
        if (candidate.hasAttribute(slotAttribute)) {
            const inner = candidate.querySelector<HTMLElement>(tabbableSelector);
            if (inner && !inner.closest(`[${focusAttribute}]`)) targets.push(inner);
            return;
        }
        if (candidate instanceof HTMLButtonElement && candidate.disabled) return;
        targets.push(candidate);
    });
    return targets;
};

export const syncTabStops = (root: HTMLElement, active: HTMLElement | null): HTMLElement | null => {
    const targets = getFocusTargets(root);
    const roving = targets.filter((target) => target.hasAttribute(focusAttribute));
    const current = active && roving.includes(active) ? active : (roving[0] ?? null);
    root.querySelectorAll<HTMLElement>(`[${focusAttribute}]`).forEach((node) => {
        if (node.closest('[role="toolbar"]') !== root) return;
        const nextTabIndex = node === current ? '0' : '-1';
        if (node.getAttribute('tabindex') !== nextTabIndex) node.setAttribute('tabindex', nextTabIndex);
    });
    return current;
};

export const getNavigationDelta = (key: string, orientation: ToolbarOrientation, rtl: boolean): number | 'first' | 'last' | null => {
    if (key === 'Home') return 'first';
    if (key === 'End') return 'last';
    if (orientation === 'horizontal') {
        if (key === 'ArrowRight') return rtl ? -1 : 1;
        if (key === 'ArrowLeft') return rtl ? 1 : -1;
        return null;
    }
    if (key === 'ArrowDown') return 1;
    if (key === 'ArrowUp') return -1;
    return null;
};

export const buildTooltip = (label: string, shortcut?: string): string => (shortcut ? `${label} (${shortcut})` : label);

export const isOverflowable = (item: ToolbarItem): boolean => {
    if (item.type === 'spacer' || item.type === 'separator') return true;
    if (item.type === 'text') return !item.pinned;
    if (item.type === 'custom') return !item.pinned && Boolean(item.overflowEntries?.length);
    return !item.pinned;
};

const toggleGroupEntries = (item: Extract<ToolbarItem, { type: 'toggle-group' }>): ToolbarMenuEntry[] => {
    const heading: ToolbarMenuEntry = { id: `${item.id}-heading`, label: item.label, type: 'heading' };
    if (item.selection === 'multiple') {
        return [
            heading,
            ...item.options.map<ToolbarMenuEntry>((option) => ({
                id: `${item.id}-${option.value}`,
                label: option.label,
                icon: option.icon,
                shortcut: option.shortcut,
                type: 'checkbox',
                checked: item.value.includes(option.value),
                disabled: item.disabled || option.disabled,
                onSelect: () =>
                    item.onValueChange(
                        item.value.includes(option.value) ? item.value.filter((value) => value !== option.value) : [...item.value, option.value],
                    ),
            })),
        ];
    }
    return [
        heading,
        ...item.options.map<ToolbarMenuEntry>((option) => ({
            id: `${item.id}-${option.value}`,
            label: option.label,
            icon: option.icon,
            shortcut: option.shortcut,
            type: 'radio',
            checked: item.value === option.value,
            disabled: item.disabled || option.disabled,
            onSelect: () => {
                if (item.value === option.value) {
                    if (item.allowEmpty) item.onValueChange(null);
                    return;
                }
                item.onValueChange(option.value);
            },
        })),
    ];
};

export const toMenuEntries = (item: ToolbarItem): ToolbarMenuEntry[] => {
    switch (item.type) {
        case 'separator':
            return [{ id: item.id, label: '', type: 'separator' }];
        case 'spacer':
        case 'text':
            return [];
        case 'custom':
            return item.overflowEntries ?? [];
        case 'toggle':
            return [
                {
                    id: item.id,
                    label: item.label,
                    icon: item.icon,
                    shortcut: item.shortcut,
                    type: 'checkbox',
                    checked: item.pressed,
                    disabled: item.disabled,
                    onSelect: () => item.onPressedChange(!item.pressed),
                },
            ];
        case 'toggle-group':
            return toggleGroupEntries(item);
        case 'menu':
            return [
                { id: `${item.id}-heading`, label: item.label, type: 'heading' },
                ...item.entries.map((entry) => ({ ...entry, disabled: item.disabled || entry.disabled })),
            ];
        default:
            return [
                {
                    id: item.id,
                    label: item.label,
                    icon: item.icon,
                    shortcut: item.shortcut,
                    disabled: item.disabled,
                    danger: item.variant === 'danger',
                    onSelect: item.onClick,
                },
            ];
    }
};

export const tidyMenuEntries = (entries: ToolbarMenuEntry[]): ToolbarMenuEntry[] => {
    const result: ToolbarMenuEntry[] = [];
    entries.forEach((entry) => {
        if (entry.type === 'separator') {
            if (result.length === 0 || result[result.length - 1].type === 'separator') return;
        }
        if (entry.type === 'heading' && result.length > 0 && result[result.length - 1].type !== 'separator') {
            result.push({ id: `${entry.id}-sep`, label: '', type: 'separator' });
        }
        result.push(entry);
    });
    while (result.length && result[result.length - 1].type === 'separator') result.pop();
    return result;
};

export const sameIds = (a: string[], b: string[]): boolean => a.length === b.length && a.every((value, index) => value === b[index]);
