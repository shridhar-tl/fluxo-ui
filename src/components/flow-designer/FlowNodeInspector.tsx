import { memo, ReactNode, useMemo } from 'react';
import { CopyIcon, TrashIcon, WarningIcon } from '../../assets/icons';
import { Button } from '../Button';
import { Dropdown } from '../Dropdown';
import { FieldLabel } from '../FieldLabel';
import { TextArea } from '../TextArea';
import { TextInput } from '../TextInput';
import { FlowId, FlowInspectorContext, FlowNode, FlowNodeDataRecord, FlowValue } from './flow-types';
import { FlowTypeMap, getEdgesFromPort, getNodeLabel, getOutputPorts, hasInput, isNodeDeletable, isNodeDuplicable } from './flow-utils';
import FlowFieldEditor from './FlowFieldEditor';

interface FlowNodeInspectorProps {
    node: FlowNode;
    value: FlowValue;
    typeMap: FlowTypeMap;
    readOnly: boolean;
    errors: string[];
    idPrefix: string;
    allowSelfLoops: boolean;
    createItemId: () => string;
    renderInspector?: (context: FlowInspectorContext) => ReactNode;
    onUpdateNode: (id: FlowId, patch: Partial<FlowNode>) => void;
    onUpdateData: (id: FlowId, patch: FlowNodeDataRecord) => void;
    onConnectPort: (nodeId: FlowId, portId: string, targetId: FlowId | null) => void;
    onDuplicate: (ids: FlowId[]) => void;
    onDelete: (ids: FlowId[]) => void;
}

function FlowNodeInspector({
    node,
    value,
    typeMap,
    readOnly,
    errors,
    idPrefix,
    allowSelfLoops,
    createItemId,
    renderInspector,
    onUpdateNode,
    onUpdateData,
    onConnectPort,
    onDuplicate,
    onDelete,
}: FlowNodeInspectorProps) {
    const definition = typeMap.get(node.type);
    const ports = useMemo(() => getOutputPorts(definition, node), [definition, node]);
    const data = node.data ?? {};
    const fieldPrefix = `${idPrefix}-${node.id}`;

    const targetOptions = useMemo(
        () =>
            value.nodes
                .filter((candidate) => (allowSelfLoops || candidate.id !== node.id) && hasInput(typeMap.get(candidate.type)))
                .map((candidate) => ({ label: getNodeLabel(candidate, typeMap), value: candidate.id })),
        [value.nodes, node.id, typeMap, allowSelfLoops],
    );

    const context: FlowInspectorContext = {
        node,
        definition,
        value,
        readOnly,
        errors,
        updateNode: (patch) => onUpdateNode(node.id, patch),
        updateData: (patch) => onUpdateData(node.id, patch),
    };

    const custom = renderInspector?.(context);

    return (
        <div className="eui-flow-inspector-body">
            {errors.length > 0 && (
                <div className="eui-flow-inspector-issues" role="alert">
                    <WarningIcon aria-hidden="true" />
                    <ul>
                        {errors.map((message, index) => (
                            <li key={`${index}-${message}`}>{message}</li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="eui-flow-field">
                <FieldLabel label="Name" htmlFor={`${fieldPrefix}-label`}>
                    <TextInput
                        id={`${fieldPrefix}-label`}
                        value={node.label ?? ''}
                        placeholder={definition?.label ?? node.type}
                        readonly={readOnly}
                        size="sm"
                        maxLength={80}
                        onChange={(event) => onUpdateNode(node.id, { label: event.value })}
                    />
                </FieldLabel>
            </div>
            <div className="eui-flow-field">
                <FieldLabel label="Notes" htmlFor={`${fieldPrefix}-description`} optional>
                    <TextArea
                        id={`${fieldPrefix}-description`}
                        value={node.description ?? ''}
                        rows={2}
                        autoResize
                        readonly={readOnly}
                        size="sm"
                        onChange={(event) => onUpdateNode(node.id, { description: event.value || undefined })}
                    />
                </FieldLabel>
            </div>
            {custom ??
                definition?.fields
                    ?.filter((field) => !field.visible || field.visible(data))
                    .map((field) => (
                        <FlowFieldEditor
                            key={field.name}
                            field={field}
                            value={data[field.name]}
                            data={data}
                            readOnly={readOnly}
                            idPrefix={fieldPrefix}
                            createItemId={createItemId}
                            onChange={(fieldValue) => onUpdateData(node.id, { [field.name]: fieldValue })}
                        />
                    ))}
            {ports.length > 0 && (
                <div className="eui-flow-inspector-section" role="group" aria-label="Next steps">
                    <div className="eui-flow-inspector-section-title">Next step{ports.length > 1 ? 's' : ''}</div>
                    {ports.map((port) => {
                        const target = getEdgesFromPort(value, node.id, port.id)[0]?.target;
                        const selectId = `${fieldPrefix}-port-${port.id}`;
                        return (
                            <div key={port.id} className="eui-flow-field">
                                <FieldLabel label={port.label ?? (ports.length > 1 ? port.id : 'Continue to')} htmlFor={selectId}>
                                    <Dropdown
                                        id={selectId}
                                        options={targetOptions}
                                        value={target}
                                        placeholder="Not connected"
                                        showClear={!readOnly}
                                        searchable={targetOptions.length > 8}
                                        readOnly={readOnly}
                                        size="sm"
                                        ariaLabel={`Next step for ${port.label ?? port.id}`}
                                        onChange={(event) => onConnectPort(node.id, port.id, (event.value as FlowId | undefined) ?? null)}
                                    />
                                </FieldLabel>
                            </div>
                        );
                    })}
                </div>
            )}
            {!readOnly && (
                <div className="eui-flow-inspector-actions">
                    {isNodeDuplicable(node, typeMap, value) && (
                        <Button leftIcon={CopyIcon} size="sm" layout="outlined" label="Duplicate" onClick={() => onDuplicate([node.id])} />
                    )}
                    {isNodeDeletable(node, typeMap) && (
                        <Button leftIcon={TrashIcon} size="sm" layout="outlined" variant="danger" label="Delete" onClick={() => onDelete([node.id])} />
                    )}
                </div>
            )}
        </div>
    );
}

export default memo(FlowNodeInspector);
