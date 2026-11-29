import React, { memo } from 'react';
import { Chips } from '../Chips';
import { Dropdown } from '../Dropdown';
import { FieldLabel } from '../FieldLabel';
import { InputSwitch } from '../InputSwitch';
import { Multiselect } from '../Multiselect';
import { NumericInput } from '../NumericInput';
import { TextArea } from '../TextArea';
import { TextInput } from '../TextInput';
import { FlowFieldDefinition, FlowNodeDataRecord } from './flow-types';
import FlowListField from './FlowListField';

interface FlowFieldEditorProps {
    field: FlowFieldDefinition;
    value: unknown;
    data: FlowNodeDataRecord;
    readOnly: boolean;
    idPrefix: string;
    createItemId: () => string;
    onChange: (value: unknown) => void;
}

const toStringList = (value: unknown): string[] => (Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []);

const toOptionList = (field: FlowFieldDefinition) => (field.options ?? []).map((option) => ({ label: option.label, value: option.value }));

function FlowFieldEditor({ field, value, data, readOnly, idPrefix, createItemId, onChange }: FlowFieldEditorProps) {
    const id = `${idPrefix}-${field.name}`;

    if (field.type === 'list') {
        return (
            <FlowListField
                field={field}
                items={Array.isArray(value) ? (value as FlowNodeDataRecord[]) : []}
                readOnly={readOnly}
                idPrefix={id}
                createItemId={createItemId}
                onChange={onChange}
                renderItemField={(itemField, itemValue, onItemChange, itemPrefix, itemData) => (
                    <FlowFieldEditor
                        field={itemField}
                        value={itemValue}
                        data={itemData}
                        readOnly={readOnly}
                        idPrefix={itemPrefix}
                        createItemId={createItemId}
                        onChange={onItemChange}
                    />
                )}
            />
        );
    }

    if (field.type === 'switch') {
        return (
            <div className="eui-flow-field eui-flow-field-switch">
                <InputSwitch id={id} checked={!!value} label={field.label} disabled={readOnly} onChange={(event) => onChange(event.value)} />
                {field.helperText && <span className="eui-flow-field-hint">{field.helperText}</span>}
            </div>
        );
    }

    let control: React.ReactNode;
    if (field.type === 'custom') {
        control = field.render?.({ field, value, data, id, readOnly, onChange }) ?? null;
    } else if (field.type === 'textarea') {
        control = (
            <TextArea
                id={id}
                value={typeof value === 'string' ? value : ''}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                rows={field.rows ?? 3}
                autoResize
                maxHeight="240px"
                readonly={readOnly}
                required={field.required}
                size="sm"
                onChange={(event) => onChange(event.value)}
            />
        );
    } else if (field.type === 'number') {
        control = (
            <NumericInput
                id={id}
                value={typeof value === 'number' ? value : undefined}
                placeholder={field.placeholder}
                min={field.min}
                max={field.max}
                readonly={readOnly}
                required={field.required}
                size="sm"
                onChange={(event) => onChange(event.value)}
            />
        );
    } else if (field.type === 'select') {
        control = (
            <Dropdown
                id={id}
                options={toOptionList(field)}
                value={value as string | number | undefined}
                placeholder={field.placeholder ?? 'Select'}
                readOnly={readOnly}
                required={field.required}
                size="sm"
                ariaLabel={field.label}
                onChange={(event) => onChange(event.value)}
            />
        );
    } else if (field.type === 'multiselect') {
        control = (
            <Multiselect
                id={id}
                options={toOptionList(field)}
                value={Array.isArray(value) ? value : []}
                placeholder={field.placeholder ?? 'Select'}
                readonly={readOnly}
                required={field.required}
                maxSelectedItems={field.maxItems}
                searchable={(field.options?.length ?? 0) > 8}
                size="sm"
                onChange={(event) => onChange(event.value)}
            />
        );
    } else if (field.type === 'chips') {
        control = (
            <Chips
                id={id}
                value={toStringList(value)}
                placeholder={field.placeholder}
                maxItems={field.maxItems}
                readonly={readOnly}
                ariaLabel={field.label}
                size="sm"
                onChange={(event) => onChange(event.value)}
            />
        );
    } else {
        control = (
            <TextInput
                id={id}
                value={typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                readonly={readOnly}
                required={field.required}
                size="sm"
                onChange={(event) => onChange(event.value)}
            />
        );
    }

    return (
        <div className="eui-flow-field">
            <FieldLabel label={field.label} required={field.required} hint={field.helperText} htmlFor={id}>
                {control}
            </FieldLabel>
        </div>
    );
}

export default memo(FlowFieldEditor);
