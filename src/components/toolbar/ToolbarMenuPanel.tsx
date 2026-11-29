import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { createPortal } from 'react-dom';

import cn from 'classnames';

import { CheckIcon } from '../../assets/icons';
import Icon from '../Icon';
import type { ToolbarMenuEntry, ToolbarMenuPlacement } from './toolbar-types';

interface ToolbarMenuPanelProps {
    id: string;
    labelledBy: string;
    anchorRef: RefObject<HTMLElement | null>;
    entries: ToolbarMenuEntry[];
    placement: ToolbarMenuPlacement;
    initialFocus: 'first' | 'last';
    onClose: (restoreFocus: boolean) => void;
}

interface PanelPosition {
    top: number;
    left: number;
}

const viewportMargin = 8;
const anchorGap = 4;

const menuItemSelector = '[data-eui-toolbar-menuitem="true"]:not(:disabled)';

const getMenuItems = (root: HTMLElement | null): HTMLElement[] => (root ? Array.from(root.querySelectorAll<HTMLElement>(menuItemSelector)) : []);

const focusNode = (node: HTMLElement | undefined) => {
    if (!node) return;
    node.focus({ preventScroll: true });
};

interface MenuSection {
    key: string;
    heading?: ToolbarMenuEntry;
    entries: ToolbarMenuEntry[];
}

const groupEntries = (entries: ToolbarMenuEntry[]): MenuSection[] => {
    const sections: MenuSection[] = [];
    let current: MenuSection = { key: 'section-root', entries: [] };
    entries.forEach((entry) => {
        if (entry.type === 'heading') {
            if (current.entries.length || current.heading) sections.push(current);
            current = { key: `section-${entry.id}`, heading: entry, entries: [] };
            return;
        }
        if (entry.type === 'separator' && current.heading) {
            sections.push(current);
            current = { key: `section-after-${entry.id}`, entries: [entry] };
            return;
        }
        current.entries.push(entry);
    });
    if (current.entries.length || current.heading) sections.push(current);
    return sections;
};

const entryRole = (entry: ToolbarMenuEntry): 'menuitem' | 'menuitemcheckbox' | 'menuitemradio' => {
    if (entry.type === 'checkbox') return 'menuitemcheckbox';
    if (entry.type === 'radio') return 'menuitemradio';
    return 'menuitem';
};

const computePanelPosition = (anchor: HTMLElement, panel: HTMLElement, placement: ToolbarMenuPlacement): PanelPosition => {
    const anchorRect = anchor.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let vertical = placement.startsWith('top') ? 'top' : 'bottom';
    const spaceBelow = viewportHeight - anchorRect.bottom;
    const spaceAbove = anchorRect.top;
    if (vertical === 'bottom' && spaceBelow < panelRect.height + viewportMargin && spaceAbove > spaceBelow) vertical = 'top';
    else if (vertical === 'top' && spaceAbove < panelRect.height + viewportMargin && spaceBelow > spaceAbove) vertical = 'bottom';

    const top = vertical === 'bottom' ? anchorRect.bottom + anchorGap : anchorRect.top - panelRect.height - anchorGap;
    let left = placement.endsWith('start') ? anchorRect.left : anchorRect.right - panelRect.width;
    left = Math.min(left, viewportWidth - panelRect.width - viewportMargin);
    left = Math.max(left, viewportMargin);

    return { top: top + window.scrollY, left: left + window.scrollX };
};

const ToolbarMenuPanel: React.FC<ToolbarMenuPanelProps> = ({ id, labelledBy, anchorRef, entries, placement, initialFocus, onClose }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<PanelPosition | null>(null);
    const typeAheadRef = useRef<{ buffer: string; timer: number | null }>({ buffer: '', timer: null });

    const reposition = useCallback(() => {
        if (!anchorRef.current || !panelRef.current) return;
        setPosition(computePanelPosition(anchorRef.current, panelRef.current, placement));
    }, [anchorRef, placement]);

    useLayoutEffect(() => {
        reposition();
    }, [reposition, entries]);

    useEffect(() => {
        window.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        return () => {
            window.removeEventListener('scroll', reposition, true);
            window.removeEventListener('resize', reposition);
        };
    }, [reposition]);

    useEffect(() => {
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
            onClose(false);
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [anchorRef, onClose]);

    useEffect(() => {
        if (!position) return;
        const items = getMenuItems(panelRef.current);
        if (panelRef.current?.contains(document.activeElement)) return;
        focusNode(initialFocus === 'last' ? items[items.length - 1] : items[0]);
    }, [position, initialFocus]);

    useEffect(() => {
        const typeAhead = typeAheadRef.current;
        return () => {
            if (typeAhead.timer) window.clearTimeout(typeAhead.timer);
        };
    }, []);

    const moveFocus = useCallback((delta: number | 'first' | 'last') => {
        const items = getMenuItems(panelRef.current);
        if (!items.length) return;
        if (delta === 'first') return focusNode(items[0]);
        if (delta === 'last') return focusNode(items[items.length - 1]);
        const currentIndex = items.indexOf(document.activeElement as HTMLElement);
        const nextIndex = currentIndex === -1 ? (delta > 0 ? 0 : items.length - 1) : (currentIndex + delta + items.length) % items.length;
        focusNode(items[nextIndex]);
    }, []);

    const handleTypeAhead = useCallback((character: string) => {
        const typeAhead = typeAheadRef.current;
        if (typeAhead.timer) window.clearTimeout(typeAhead.timer);
        typeAhead.buffer = `${typeAhead.buffer}${character}`.toLowerCase();
        const match = getMenuItems(panelRef.current).find((item) => (item.textContent ?? '').trim().toLowerCase().startsWith(typeAhead.buffer));
        focusNode(match);
        typeAhead.timer = window.setTimeout(() => {
            typeAhead.buffer = '';
        }, 600);
    }, []);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                moveFocus(1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                moveFocus(-1);
                break;
            case 'Home':
                event.preventDefault();
                moveFocus('first');
                break;
            case 'End':
                event.preventDefault();
                moveFocus('last');
                break;
            case 'Escape':
                event.preventDefault();
                event.stopPropagation();
                onClose(true);
                break;
            case 'Tab':
                onClose(true);
                break;
            default:
                if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) handleTypeAhead(event.key);
        }
    };

    const handleSelect = (entry: ToolbarMenuEntry) => {
        if (entry.disabled) return;
        entry.onSelect?.();
        onClose(true);
    };

    const sections = useMemo(() => groupEntries(entries), [entries]);

    const renderEntry = (entry: ToolbarMenuEntry) => {
        if (entry.type === 'separator') return <div key={entry.id} role="separator" className="eui-toolbar-menu-separator" />;
        const checkable = entry.type === 'checkbox' || entry.type === 'radio';
        return (
            <button
                key={entry.id}
                type="button"
                role={entryRole(entry)}
                tabIndex={-1}
                data-eui-toolbar-menuitem="true"
                aria-checked={checkable ? Boolean(entry.checked) : undefined}
                disabled={entry.disabled}
                className={cn('eui-toolbar-menu-item', {
                    'eui-toolbar-menu-item-danger': entry.danger,
                    'eui-toolbar-menu-item-checked': checkable && entry.checked,
                })}
                onClick={() => handleSelect(entry)}
            >
                {checkable && (
                    <span className="eui-toolbar-menu-check" aria-hidden="true">
                        {entry.checked && <CheckIcon />}
                    </span>
                )}
                {entry.icon && <Icon icon={entry.icon} className="eui-toolbar-menu-icon" />}
                <span className="eui-toolbar-menu-label">{entry.label}</span>
                {entry.shortcut && (
                    <span className="eui-toolbar-menu-shortcut" aria-hidden="true">
                        {entry.shortcut}
                    </span>
                )}
            </button>
        );
    };

    return createPortal(
        <div
            ref={panelRef}
            id={id}
            role="menu"
            aria-labelledby={labelledBy}
            aria-orientation="vertical"
            className="eui-toolbar-menu"
            style={{
                top: position?.top ?? 0,
                left: position?.left ?? 0,
                visibility: position ? 'visible' : 'hidden',
            }}
            onKeyDown={handleKeyDown}
        >
            {sections.map((section) =>
                section.heading ? (
                    <div key={section.key} role="group" aria-labelledby={`${id}-${section.heading.id}`}>
                        <div id={`${id}-${section.heading.id}`} role="presentation" className="eui-toolbar-menu-heading">
                            {section.heading.label}
                        </div>
                        {section.entries.map(renderEntry)}
                    </div>
                ) : (
                    <React.Fragment key={section.key}>{section.entries.map(renderEntry)}</React.Fragment>
                ),
            )}
        </div>,
        document.body,
    );
};

export { ToolbarMenuPanel };
