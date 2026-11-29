import { memo, useMemo, useState } from 'react';
import { SearchIcon, TimesIcon } from '../../assets/icons';
import { Button } from '../Button';
import { TextInput } from '../TextInput';
import { FlowNodeTypeDefinition, FlowValue } from './flow-types';
import { canAddType, defaultFlowCategory, matchesNodeType } from './flow-utils';
import FlowPaletteItem from './FlowPaletteItem';

interface FlowPaletteProps {
    nodeTypes: FlowNodeTypeDefinition[];
    value: FlowValue;
    containerId: string;
    title: string;
    onAdd: (type: string) => void;
    onClose?: () => void;
}

function FlowPalette({ nodeTypes, value, containerId, title, onAdd, onClose }: FlowPaletteProps) {
    const [query, setQuery] = useState('');
    const paletteContainerId = `${containerId}-palette`;

    const groups = useMemo(() => {
        const map = new Map<string, FlowNodeTypeDefinition[]>();
        nodeTypes
            .filter((definition) => !definition.hidden && matchesNodeType(definition, query.trim()))
            .forEach((definition) => {
                const category = definition.category ?? defaultFlowCategory;
                const list = map.get(category);
                if (list) list.push(definition);
                else map.set(category, [definition]);
            });
        return [...map.entries()];
    }, [nodeTypes, query]);

    let index = 0;

    return (
        <aside className="eui-flow-palette" aria-label={title}>
            <div className="eui-flow-panel-header">
                <span className="eui-flow-panel-title">{title}</span>
                {onClose && <Button leftIcon={TimesIcon} size="xs" layout="plain" ariaLabel="Close steps panel" onClick={onClose} />}
            </div>
            <div className="eui-flow-palette-search">
                <TextInput
                    value={query}
                    onChange={(event) => setQuery(event.value ?? '')}
                    placeholder="Search steps"
                    leftIcon={<SearchIcon width={14} height={14} />}
                    clearable
                    onClear={() => setQuery('')}
                    size="sm"
                    aria-label="Search steps"
                />
            </div>
            <div className="eui-flow-palette-list">
                {groups.length === 0 && <div className="eui-flow-palette-empty">No steps match “{query}”</div>}
                {groups.map(([category, definitions]) => (
                    <div key={category} className="eui-flow-palette-group" role="group" aria-label={category}>
                        <div className="eui-flow-palette-category">{category}</div>
                        {definitions.map((definition) => {
                            index += 1;
                            return (
                                <FlowPaletteItem
                                    key={definition.type}
                                    definition={definition}
                                    containerId={paletteContainerId}
                                    index={index}
                                    disabled={!canAddType(value, definition)}
                                    onAdd={onAdd}
                                />
                            );
                        })}
                    </div>
                ))}
            </div>
            <div className="eui-flow-palette-hint">Drag a step onto the canvas or a + button, or tap it to add. On touch screens, drag by the icon.</div>
        </aside>
    );
}

export default memo(FlowPalette);
