import React, { memo, useCallback, useId, useMemo, useState } from 'react';
import { SearchIcon } from '../../assets/icons';
import { Popover } from '../Popover';
import { TextInput } from '../TextInput';
import type { ListItem, ListItemGroup } from '../../types';
import { FlowNodeTypeDefinition, FlowValue } from './flow-types';
import { canAddType, defaultFlowCategory, hasInput, matchesNodeType } from './flow-utils';

interface FlowNodePickerProps {
    isOpen: boolean;
    anchor: HTMLElement | null;
    nodeTypes: FlowNodeTypeDefinition[];
    value: FlowValue;
    requireInput: boolean;
    onSelect: (type: string) => void;
    onClose: () => void;
}

const renderPickerItem = (item: ListItem) => {
    const definition = item.definition as FlowNodeTypeDefinition;
    return (
        <span className="eui-flow-picker-item" style={definition.color ? ({ '--eui-flow-node-color': definition.color } as React.CSSProperties) : undefined}>
            <span className="eui-flow-node-icon" aria-hidden="true">
                {definition.icon ?? <span className="eui-flow-node-initial">{definition.label.charAt(0).toUpperCase()}</span>}
            </span>
            <span className="eui-flow-palette-text">
                <span className="eui-flow-palette-label">{definition.label}</span>
                {definition.description && <span className="eui-flow-palette-description">{definition.description}</span>}
            </span>
        </span>
    );
};

function FlowNodePicker({ isOpen, anchor, nodeTypes, value, requireInput, onSelect, onClose }: FlowNodePickerProps) {
    const [query, setQuery] = useState('');
    const [highlight, setHighlight] = useState<{ index: number; optionId: string | null }>({ index: -1, optionId: null });
    const listboxId = `${useId()}-picker`;

    const handleClose = useCallback(() => {
        setQuery('');
        onClose();
    }, [onClose]);

    const { items, groups } = useMemo(() => {
        const grouped = new Map<string, ListItem[]>();
        nodeTypes
            .filter((definition) => !definition.hidden && matchesNodeType(definition, query.trim()))
            .forEach((definition) => {
                const disabled = !canAddType(value, definition) || (requireInput && !hasInput(definition));
                const item: ListItem = { label: definition.label, value: definition.type, disabled, definition };
                const category = definition.category ?? defaultFlowCategory;
                const list = grouped.get(category);
                if (list) list.push(item);
                else grouped.set(category, [item]);
            });
        const groupList: ListItemGroup[] = [...grouped.entries()].map(([label, list]) => ({ label, items: list }));
        return { items: groupList.flatMap((group) => group.items), groups: groupList.length > 1 ? groupList : undefined };
    }, [nodeTypes, value, requireInput, query]);

    const choose = useCallback(
        (item: ListItem) => {
            if (item.disabled) return;
            setQuery('');
            onSelect(item.value as string);
        },
        [onSelect],
    );

    const handleSearchKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key !== 'Enter' || highlight.index >= 0) return;
            const first = items.find((item) => !item.disabled);
            if (!first) return;
            event.preventDefault();
            choose(first);
        },
        [choose, highlight.index, items],
    );

    return (
        <Popover
            isOpen={isOpen}
            onClose={handleClose}
            triggerElement={anchor}
            items={items}
            groups={groups}
            width="280px"
            maxHeight="360px"
            emptyMessage="No matching steps"
            mobileTitle="Add a step"
            mobileSearch={{ value: query, onChange: setQuery, placeholder: 'Search steps' }}
            hideChildrenOnMobile
            className="eui-flow-picker"
            listboxId={listboxId}
            onHighlightChange={(index, optionId) => setHighlight({ index, optionId })}
            onSelect={choose}
            renderItemContent={renderPickerItem}
        >
            <div className="eui-flow-picker-search">
                <TextInput
                    value={query}
                    autoFocus
                    size="sm"
                    placeholder="Search steps"
                    leftIcon={<SearchIcon width={14} height={14} />}
                    aria-label="Search steps"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={highlight.optionId ?? undefined}
                    onKeyDown={handleSearchKeyDown}
                    onChange={(event) => setQuery(event.value ?? '')}
                />
            </div>
        </Popover>
    );
}

export default memo(FlowNodePicker);
