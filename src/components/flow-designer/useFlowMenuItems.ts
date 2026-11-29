import { useMemo } from 'react';
import { CopyIcon, EditIcon, FitViewIcon, PlusIcon, TidyLayoutIcon, TrashIcon, UnlinkIcon } from '../../assets/icons';
import { FlowId, FlowLayoutMode, FlowMenuRequest, FlowPickerRequest, FlowValue } from './flow-types';
import { FlowTypeMap, getOutputPorts, isNodeDeletable, isNodeDuplicable } from './flow-utils';
import { FlowMenuItem } from './FlowMenu';

interface FlowMenuItemsOptions {
    request: FlowMenuRequest | null;
    value: FlowValue;
    typeMap: FlowTypeMap;
    readOnly: boolean;
    layout: FlowLayoutMode;
    showInspector: boolean;
    hasClipboard: boolean;
    openInspectorFor: (id: FlowId) => void;
    openEdgeInspector: (id: FlowId) => void;
    openPicker: (request: FlowPickerRequest) => void;
    duplicateNodes: (ids: FlowId[]) => void;
    toggleCollapse: (id: FlowId) => void;
    disconnectNode: (id: FlowId) => void;
    deleteNodes: (ids: FlowId[]) => void;
    deleteEdges: (ids: FlowId[]) => void;
    selectAll: () => void;
    paste: () => void;
    fitView: () => void;
    tidyUp: () => void;
}

export function useFlowMenuItems({
    request,
    value,
    typeMap,
    readOnly,
    layout,
    showInspector,
    hasClipboard,
    openInspectorFor,
    openEdgeInspector,
    openPicker,
    duplicateNodes,
    toggleCollapse,
    disconnectNode,
    deleteNodes,
    deleteEdges,
    selectAll,
    paste,
    fitView,
    tidyUp,
}: FlowMenuItemsOptions): FlowMenuItem[] {
    return useMemo<FlowMenuItem[]>(() => {
        if (!request) return [];
        if (request.nodeId) {
            const node = value.nodes.find((n) => n.id === request.nodeId);
            if (!node) return [];
            const ports = getOutputPorts(typeMap.get(node.type), node);
            const items: FlowMenuItem[] = [];
            if (showInspector) items.push({ id: 'edit', label: 'Open settings', icon: EditIcon, action: () => openInspectorFor(node.id) });
            if (ports.length && !readOnly)
                items.push({
                    id: 'add-after',
                    label: 'Add step after',
                    icon: PlusIcon,
                    action: () => openPicker({ anchor: request.anchor, connectFrom: { nodeId: node.id, port: ports[0].id } }),
                });
            if (!readOnly) {
                items.push({
                    id: 'duplicate',
                    label: 'Duplicate',
                    icon: CopyIcon,
                    disabled: !isNodeDuplicable(node, typeMap, value),
                    action: () => duplicateNodes([node.id]),
                });
            }
            items.push({ id: 'collapse', label: node.collapsed ? 'Expand' : 'Collapse', action: () => toggleCollapse(node.id) });
            if (!readOnly) {
                items.push({
                    id: 'disconnect',
                    label: 'Remove connections',
                    icon: UnlinkIcon,
                    disabled: !value.edges.some((edge) => edge.source === node.id || edge.target === node.id),
                    action: () => disconnectNode(node.id),
                });
                items.push({
                    id: 'delete',
                    label: 'Delete',
                    icon: TrashIcon,
                    danger: true,
                    disabled: !isNodeDeletable(node, typeMap),
                    action: () => deleteNodes([node.id]),
                });
            }
            return items;
        }
        if (request.edgeId) {
            const edgeId = request.edgeId;
            const items: FlowMenuItem[] = [];
            if (!readOnly) items.push({ id: 'insert', label: 'Insert step', icon: PlusIcon, action: () => openPicker({ anchor: request.anchor, insertEdgeId: edgeId }) });
            items.push({ id: 'edit', label: readOnly ? 'View connection' : 'Edit connection', icon: EditIcon, action: () => openEdgeInspector(edgeId) });
            if (!readOnly) items.push({ id: 'delete', label: 'Remove connection', icon: TrashIcon, danger: true, action: () => deleteEdges([edgeId]) });
            return items;
        }
        const items: FlowMenuItem[] = [];
        if (!readOnly) {
            items.push({ id: 'add', label: 'Add step here', icon: PlusIcon, action: () => openPicker({ anchor: request.anchor, position: request.worldPoint }) });
            items.push({ id: 'paste', label: 'Paste', disabled: !hasClipboard, action: paste });
        }
        items.push({ id: 'select-all', label: 'Select all', action: selectAll });
        items.push({ id: 'fit', label: 'Fit to screen', icon: FitViewIcon, action: fitView });
        if (!readOnly && layout === 'free') items.push({ id: 'tidy', label: 'Tidy up', icon: TidyLayoutIcon, action: tidyUp });
        return items;
    }, [
        request,
        value,
        typeMap,
        readOnly,
        layout,
        showInspector,
        hasClipboard,
        openInspectorFor,
        openEdgeInspector,
        openPicker,
        duplicateNodes,
        toggleCollapse,
        disconnectNode,
        deleteNodes,
        deleteEdges,
        selectAll,
        paste,
        fitView,
        tidyUp,
    ]);
}

export default useFlowMenuItems;
