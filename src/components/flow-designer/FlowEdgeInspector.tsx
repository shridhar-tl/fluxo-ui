import { memo } from 'react';
import { ArrowRightIcon, TrashIcon } from '../../assets/icons';
import { Button } from '../Button';
import { Dropdown } from '../Dropdown';
import { FieldLabel } from '../FieldLabel';
import { InputSwitch } from '../InputSwitch';
import { TextInput } from '../TextInput';
import { FlowEdge, FlowEdgeType, FlowId, FlowValue } from './flow-types';
import { FlowTypeMap, getNodeLabel, getOutputPorts, getPortOf } from './flow-utils';

interface FlowEdgeInspectorProps {
    edge: FlowEdge;
    value: FlowValue;
    typeMap: FlowTypeMap;
    readOnly: boolean;
    idPrefix: string;
    onUpdateEdge: (id: FlowId, patch: Partial<FlowEdge>) => void;
    onDelete: (ids: FlowId[]) => void;
    onFocusNode: (id: FlowId) => void;
}

const lineOptions: Array<{ label: string; value: FlowEdgeType | '' }> = [
    { label: 'Designer default', value: '' },
    { label: 'Curved', value: 'bezier' },
    { label: 'Rounded steps', value: 'smoothstep' },
    { label: 'Sharp steps', value: 'step' },
    { label: 'Straight', value: 'straight' },
];

function FlowEdgeInspector({ edge, value, typeMap, readOnly, idPrefix, onUpdateEdge, onDelete, onFocusNode }: FlowEdgeInspectorProps) {
    const source = value.nodes.find((node) => node.id === edge.source);
    const target = value.nodes.find((node) => node.id === edge.target);
    const port = source ? getOutputPorts(typeMap.get(source.type), source).find((p) => p.id === getPortOf(edge)) : undefined;
    const prefix = `${idPrefix}-edge-${edge.id}`;

    return (
        <div className="eui-flow-inspector-body">
            <div className="eui-flow-edge-route">
                <Button size="sm" layout="plain" label={getNodeLabel(source, typeMap)} onClick={() => onFocusNode(edge.source)} />
                <ArrowRightIcon className="eui-flow-edge-route-arrow" aria-hidden="true" />
                <Button size="sm" layout="plain" label={getNodeLabel(target, typeMap)} onClick={() => onFocusNode(edge.target)} />
            </div>
            {port?.label && <div className="eui-flow-field-hint">From output “{port.label}”</div>}
            <div className="eui-flow-field">
                <FieldLabel label="Label" htmlFor={`${prefix}-label`} optional>
                    <TextInput
                        id={`${prefix}-label`}
                        value={edge.label ?? ''}
                        readonly={readOnly}
                        size="sm"
                        maxLength={60}
                        onChange={(event) => onUpdateEdge(edge.id, { label: event.value || undefined })}
                    />
                </FieldLabel>
            </div>
            <div className="eui-flow-field">
                <FieldLabel label="Line style" htmlFor={`${prefix}-type`}>
                    <Dropdown
                        id={`${prefix}-type`}
                        options={lineOptions}
                        value={edge.type ?? ''}
                        readOnly={readOnly}
                        size="sm"
                        ariaLabel="Line style"
                        onChange={(event) => onUpdateEdge(edge.id, { type: (event.value as FlowEdgeType | '') || undefined })}
                    />
                </FieldLabel>
            </div>
            <div className="eui-flow-field eui-flow-field-switch">
                <InputSwitch
                    id={`${prefix}-animated`}
                    label="Animate flow"
                    checked={!!edge.animated}
                    disabled={readOnly}
                    onChange={(event) => onUpdateEdge(edge.id, { animated: event.value || undefined })}
                />
            </div>
            <div className="eui-flow-field eui-flow-field-switch">
                <InputSwitch
                    id={`${prefix}-dashed`}
                    label="Dashed line"
                    checked={!!edge.dashed}
                    disabled={readOnly}
                    onChange={(event) => onUpdateEdge(edge.id, { dashed: event.value || undefined })}
                />
            </div>
            {!readOnly && (
                <div className="eui-flow-inspector-actions">
                    <Button leftIcon={TrashIcon} size="sm" layout="outlined" variant="danger" label="Remove connection" onClick={() => onDelete([edge.id])} />
                </div>
            )}
        </div>
    );
}

export default memo(FlowEdgeInspector);
