import React, { memo, ReactNode } from 'react';
import { TimesIcon } from '../../assets/icons';
import { Button } from '../Button';
import { FlowEdge, FlowId, FlowInspectorContext, FlowIssue, FlowNode, FlowNodeDataRecord, FlowValue } from './flow-types';
import { FlowTypeMap } from './flow-utils';
import FlowEdgeInspector from './FlowEdgeInspector';
import FlowNodeInspector from './FlowNodeInspector';
import FlowOverviewPanel from './FlowOverviewPanel';

interface FlowInspectorProps {
    value: FlowValue;
    typeMap: FlowTypeMap;
    readOnly: boolean;
    allowSelfLoops: boolean;
    idPrefix: string;
    selectedNodeIds: FlowId[];
    selectedEdgeIds: FlowId[];
    issues: FlowIssue[] | null;
    issuesByNode: Map<FlowId, string[]>;
    createItemId: () => string;
    renderInspector?: (context: FlowInspectorContext) => ReactNode;
    onClose?: () => void;
    onUpdateNode: (id: FlowId, patch: Partial<FlowNode>) => void;
    onUpdateData: (id: FlowId, patch: FlowNodeDataRecord) => void;
    onUpdateEdge: (id: FlowId, patch: Partial<FlowEdge>) => void;
    onConnectPort: (nodeId: FlowId, portId: string, targetId: FlowId | null) => void;
    onDuplicate: (ids: FlowId[]) => void;
    onDeleteNodes: (ids: FlowId[]) => void;
    onDeleteEdges: (ids: FlowId[]) => void;
    onDeleteSelection: () => void;
    onFocusNode: (id: FlowId) => void;
    onValidate: () => void;
}

const emptyList: string[] = [];

function FlowInspector(props: FlowInspectorProps) {
    const { value, typeMap, readOnly, idPrefix, selectedNodeIds, selectedEdgeIds, onClose } = props;
    const singleNode = selectedNodeIds.length === 1 && selectedEdgeIds.length === 0 ? value.nodes.find((node) => node.id === selectedNodeIds[0]) : undefined;
    const singleEdge = selectedEdgeIds.length === 1 && selectedNodeIds.length === 0 ? value.edges.find((edge) => edge.id === selectedEdgeIds[0]) : undefined;
    const definition = singleNode ? typeMap.get(singleNode.type) : undefined;
    const title = singleNode ? definition?.label ?? singleNode.type : singleEdge ? 'Connection' : 'Flow overview';
    const style = definition?.color ? ({ '--eui-flow-node-color': definition.color } as React.CSSProperties) : undefined;

    return (
        <aside className="eui-flow-inspector" aria-label="Inspector" style={style}>
            <div className="eui-flow-panel-header">
                {singleNode && (
                    <span className="eui-flow-node-icon" aria-hidden="true">
                        {definition?.icon ?? <span className="eui-flow-node-initial">{title.charAt(0).toUpperCase()}</span>}
                    </span>
                )}
                <span className="eui-flow-panel-title">{title}</span>
                {onClose && <Button leftIcon={TimesIcon} size="xs" layout="plain" ariaLabel="Close inspector" onClick={onClose} />}
            </div>
            {singleNode ? (
                <FlowNodeInspector
                    key={singleNode.id}
                    node={singleNode}
                    value={value}
                    typeMap={typeMap}
                    readOnly={readOnly || !!singleNode.locked}
                    errors={props.issuesByNode.get(singleNode.id) ?? emptyList}
                    idPrefix={idPrefix}
                    allowSelfLoops={props.allowSelfLoops}
                    createItemId={props.createItemId}
                    renderInspector={props.renderInspector}
                    onUpdateNode={props.onUpdateNode}
                    onUpdateData={props.onUpdateData}
                    onConnectPort={props.onConnectPort}
                    onDuplicate={props.onDuplicate}
                    onDelete={props.onDeleteNodes}
                />
            ) : singleEdge ? (
                <FlowEdgeInspector
                    key={singleEdge.id}
                    edge={singleEdge}
                    value={value}
                    typeMap={typeMap}
                    readOnly={readOnly}
                    idPrefix={idPrefix}
                    onUpdateEdge={props.onUpdateEdge}
                    onDelete={props.onDeleteEdges}
                    onFocusNode={props.onFocusNode}
                />
            ) : (
                <FlowOverviewPanel
                    value={value}
                    typeMap={typeMap}
                    issues={props.issues}
                    selectedNodeIds={selectedNodeIds}
                    selectedEdgeIds={selectedEdgeIds}
                    readOnly={readOnly}
                    onFocusNode={props.onFocusNode}
                    onDuplicate={props.onDuplicate}
                    onDeleteSelection={props.onDeleteSelection}
                    onValidate={props.onValidate}
                />
            )}
        </aside>
    );
}

export default memo(FlowInspector);
