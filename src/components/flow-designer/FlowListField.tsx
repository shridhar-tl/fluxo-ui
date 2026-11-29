import React, { memo, ReactNode, useMemo } from 'react';
import { GripVerticalIcon, PlusIcon, TrashIcon } from '../../assets/icons';
import { Button } from '../Button';
import { Sortable } from '../drag-drop';
import { FlowFieldDefinition, FlowNodeDataRecord } from './flow-types';

interface FlowListFieldProps {
    field: FlowFieldDefinition;
    items: FlowNodeDataRecord[];
    readOnly: boolean;
    idPrefix: string;
    createItemId: () => string;
    onChange: (value: FlowNodeDataRecord[]) => void;
    renderItemField: (field: FlowFieldDefinition, value: unknown, onChange: (value: unknown) => void, idPrefix: string, data: FlowNodeDataRecord) => ReactNode;
}

type ListItemWithKey = FlowNodeDataRecord & { id: string };

function itemTitle(field: FlowFieldDefinition, item: FlowNodeDataRecord, index: number): string {
    const textField = field.itemFields?.find((f) => f.type === 'text' && typeof item[f.name] === 'string' && (item[f.name] as string).trim());
    const base = `${field.itemLabel ?? 'Item'} ${index + 1}`;
    return textField ? `${base} · ${item[textField.name] as string}` : base;
}

function createItem(field: FlowFieldDefinition, id: string): FlowNodeDataRecord {
    const item: FlowNodeDataRecord = { id };
    field.itemFields?.forEach((itemField) => {
        if (itemField.defaultValue !== undefined) item[itemField.name] = itemField.defaultValue;
    });
    return item;
}

function FlowListField({ field, items, readOnly, idPrefix, createItemId, onChange, renderItemField }: FlowListFieldProps) {
    const keyed = useMemo<ListItemWithKey[]>(
        () => items.map((item, index) => ({ ...item, id: typeof item.id === 'string' && item.id ? item.id : `${idPrefix}-item-${index}` })),
        [items, idPrefix],
    );
    const canAdd = !readOnly && (field.maxItems === undefined || items.length < field.maxItems);
    const canRemove = !readOnly && (field.minItems === undefined || items.length > field.minItems);

    const updateItem = (index: number, name: string, fieldValue: unknown) => {
        onChange(keyed.map((item, i) => (i === index ? { ...item, [name]: fieldValue } : item)));
    };

    return (
        <div className="eui-flow-field eui-flow-list-field" role="group" aria-label={field.label}>
            <div className="eui-flow-list-header">
                <span className="eui-flow-list-title">{field.label}</span>
                <span className="eui-flow-list-count">{items.length}</span>
            </div>
            {field.helperText && <span className="eui-flow-field-hint">{field.helperText}</span>}
            <Sortable<ListItemWithKey>
                items={keyed}
                idProp="id"
                itemType={`${idPrefix}-items`}
                gap="6px"
                provideDragRef
                canDragItem={() => !readOnly}
                keyboardReorder={!readOnly}
                itemAriaLabel={(item, index) => itemTitle(field, item, index)}
                onChange={(next) => onChange(next)}
                emptyHint={<div className="eui-flow-list-empty">No {(field.itemLabel ?? 'item').toLowerCase()}s yet</div>}
            >
                {(item, index, { draggable }) => (
                    <div className="eui-flow-list-item">
                        <div className="eui-flow-list-item-header">
                            {!readOnly && (
                                <span ref={draggable?.dragRef ?? undefined} className="eui-flow-list-grip" title="Drag to reorder" aria-hidden="true">
                                    <GripVerticalIcon />
                                </span>
                            )}
                            <span className="eui-flow-list-item-title">{itemTitle(field, item, index)}</span>
                            {canRemove && (
                                <Button
                                    leftIcon={TrashIcon}
                                    size="xs"
                                    layout="plain"
                                    variant="danger"
                                    ariaLabel={`Remove ${itemTitle(field, item, index)}`}
                                    onClick={() => onChange(keyed.filter((_, i) => i !== index))}
                                />
                            )}
                        </div>
                        <div className="eui-flow-list-item-body">
                            {field.itemFields
                                ?.filter((itemField) => !itemField.visible || itemField.visible(item))
                                .map((itemField) => (
                                    <React.Fragment key={itemField.name}>
                                        {renderItemField(itemField, item[itemField.name], (fieldValue) => updateItem(index, itemField.name, fieldValue), `${idPrefix}-${item.id}`, item)}
                                    </React.Fragment>
                                ))}
                        </div>
                    </div>
                )}
            </Sortable>
            {canAdd && (
                <Button
                    className="eui-flow-list-add"
                    leftIcon={PlusIcon}
                    size="sm"
                    layout="outlined"
                    label={field.addLabel ?? `Add ${(field.itemLabel ?? 'item').toLowerCase()}`}
                    onClick={() => onChange([...keyed, createItem(field, createItemId())])}
                />
            )}
        </div>
    );
}

export default memo(FlowListField);
