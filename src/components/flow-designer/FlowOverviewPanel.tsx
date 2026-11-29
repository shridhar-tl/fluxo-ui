import React, { memo } from 'react';
import { CheckCircleIcon, CopyIcon, TrashIcon, WarningIcon } from '../../assets/icons';
import { Button } from '../Button';
import { FlowId, FlowIssue, FlowValue } from './flow-types';
import { FlowTypeMap, getNodeLabel } from './flow-utils';

interface FlowOverviewPanelProps {
    value: FlowValue;
    typeMap: FlowTypeMap;
    issues: FlowIssue[] | null;
    selectedNodeIds: FlowId[];
    selectedEdgeIds: FlowId[];
    readOnly: boolean;
    onFocusNode: (id: FlowId) => void;
    onDuplicate: (ids: FlowId[]) => void;
    onDeleteSelection: () => void;
    onValidate: () => void;
}

const shortcuts: Array<[string, string]> = [
    ['Delete', 'Remove the selection'],
    ['Ctrl + D', 'Duplicate selected steps'],
    ['Ctrl + C / V', 'Copy and paste'],
    ['Ctrl + Z / Y', 'Undo and redo'],
    ['Ctrl + A', 'Select everything'],
    ['Shift + drag', 'Select an area'],
    ['Arrow keys', 'Move the selection or the canvas'],
    ['+ / − / 0 / F', 'Zoom in, out, reset, fit'],
];

function FlowOverviewPanel({
    value,
    typeMap,
    issues,
    selectedNodeIds,
    selectedEdgeIds,
    readOnly,
    onFocusNode,
    onDuplicate,
    onDeleteSelection,
    onValidate,
}: FlowOverviewPanelProps) {
    const selectionCount = selectedNodeIds.length + selectedEdgeIds.length;
    const nodeMap = new Map(value.nodes.map((node) => [node.id, node]));

    return (
        <div className="eui-flow-inspector-body">
            <div className="eui-flow-stats">
                <div className="eui-flow-stat">
                    <span className="eui-flow-stat-value">{value.nodes.length}</span>
                    <span className="eui-flow-stat-label">Steps</span>
                </div>
                <div className="eui-flow-stat">
                    <span className="eui-flow-stat-value">{value.edges.length}</span>
                    <span className="eui-flow-stat-label">Connections</span>
                </div>
                <div className="eui-flow-stat">
                    <span className="eui-flow-stat-value">{issues ? issues.length : '–'}</span>
                    <span className="eui-flow-stat-label">Issues</span>
                </div>
            </div>

            {selectionCount > 1 && (
                <div className="eui-flow-inspector-section">
                    <div className="eui-flow-inspector-section-title">{selectionCount} items selected</div>
                    {!readOnly && (
                        <div className="eui-flow-inspector-actions">
                            {selectedNodeIds.length > 0 && (
                                <Button leftIcon={CopyIcon} size="sm" layout="outlined" label="Duplicate" onClick={() => onDuplicate(selectedNodeIds)} />
                            )}
                            <Button leftIcon={TrashIcon} size="sm" layout="outlined" variant="danger" label="Delete" onClick={onDeleteSelection} />
                        </div>
                    )}
                </div>
            )}

            <div className="eui-flow-inspector-section">
                <div className="eui-flow-inspector-section-title eui-flow-inspector-section-row">
                    <span>Checks</span>
                    <Button size="xs" layout="plain" label={issues ? 'Run again' : 'Check flow'} onClick={onValidate} />
                </div>
                {issues === null && <div className="eui-flow-field-hint">Run a check to find unreachable steps and missing details.</div>}
                {issues && issues.length === 0 && (
                    <div className="eui-flow-check-ok" role="status">
                        <CheckCircleIcon aria-hidden="true" />
                        <span>No issues found</span>
                    </div>
                )}
                {issues && issues.length > 0 && (
                    <ul className="eui-flow-issue-list">
                        {issues.map((issue, index) => (
                            <li key={`${issue.nodeId ?? 'flow'}-${index}`}>
                                <WarningIcon aria-hidden="true" />
                                {issue.nodeId && nodeMap.has(issue.nodeId) ? (
                                    <Button
                                        size="xs"
                                        layout="plain"
                                        className="eui-flow-issue-link"
                                        label={`${getNodeLabel(nodeMap.get(issue.nodeId), typeMap)}: ${issue.message}`}
                                        onClick={() => onFocusNode(issue.nodeId as FlowId)}
                                    />
                                ) : (
                                    <span>{issue.message}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {!readOnly && (
                <div className="eui-flow-inspector-section">
                    <div className="eui-flow-inspector-section-title">Shortcuts</div>
                    <dl className="eui-flow-shortcuts">
                        {shortcuts.map(([keys, description]) => (
                            <React.Fragment key={keys}>
                                <dt>{keys}</dt>
                                <dd>{description}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </div>
            )}
        </div>
    );
}

export default memo(FlowOverviewPanel);
