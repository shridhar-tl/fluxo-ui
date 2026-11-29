import { createContext, ReactNode, useContext } from 'react';
import {
    FlowDirection,
    FlowEdge,
    FlowEdgeType,
    FlowId,
    FlowLayoutMode,
    FlowMenuRequest,
    FlowNode,
    FlowNodeDataRecord,
    FlowNodeGeometry,
    FlowNodeRenderContext,
    FlowPickerRequest,
    FlowPoint,
    FlowValue,
} from './flow-types';
import { FlowTypeMap } from './flow-utils';

interface FlowDesignerConfig {
    layout: FlowLayoutMode;
    direction: FlowDirection;
    edgeType: FlowEdgeType;
    readOnly: boolean;
    connectable: boolean;
    nodeWidth: number;
    containerId: string;
    renderNodeContent?: (context: FlowNodeRenderContext) => ReactNode;
    renderEdgeLabel?: (edge: FlowEdge) => ReactNode;
}

export interface FlowDesignerApi {
    getValue: () => FlowValue;
    getTypeMap: () => FlowTypeMap;
    getZoom: () => number;
    reportGeometry: (id: FlowId, geometry: FlowNodeGeometry | null) => void;
    nodePointerDown: (event: React.PointerEvent, id: FlowId) => void;
    portPointerDown: (event: React.PointerEvent, id: FlowId, portId: string) => void;
    nodeClick: (event: React.MouseEvent, id: FlowId) => void;
    nodeDoubleClick: (event: React.MouseEvent, id: FlowId) => void;
    nodeFocus: (id: FlowId) => void;
    edgeClick: (event: React.MouseEvent, id: FlowId) => void;
    edgeFocus: (id: FlowId) => void;
    openPicker: (request: FlowPickerRequest) => void;
    openPickerFromElement: (element: HTMLElement, request: Omit<FlowPickerRequest, 'anchor'>) => void;
    openMenu: (request: FlowMenuRequest) => void;
    openMenuFromElement: (element: HTMLElement, request: Omit<FlowMenuRequest, 'anchor'>) => void;
    updateNode: (id: FlowId, patch: Partial<FlowNode>) => void;
    updateNodeData: (id: FlowId, patch: FlowNodeDataRecord) => void;
    toggleCollapse: (id: FlowId) => void;
    deleteEdges: (ids: FlowId[]) => void;
    insertOnEdge: (edgeId: FlowId, type: string) => void;
    appendToPort: (nodeId: FlowId, portId: string, type: string) => void;
    relocateToEdge: (nodeId: FlowId, edgeId: FlowId) => void;
    relocateToPort: (nodeId: FlowId, sourceId: FlowId, portId: string) => void;
    canRelocateToEdge: (nodeId: FlowId, edgeId: FlowId) => boolean;
    canRelocateToPort: (nodeId: FlowId, sourceId: FlowId, portId: string) => boolean;
    addNodeAt: (type: string, world: FlowPoint) => void;
    clientToWorld: (point: FlowPoint) => FlowPoint;
    announce: (message: string) => void;
}

export interface FlowDesignerContextValue {
    config: FlowDesignerConfig;
    api: FlowDesignerApi;
}

const FlowDesignerContext = createContext<FlowDesignerContextValue | null>(null);

export function useFlowDesigner(): FlowDesignerContextValue {
    const ctx = useContext(FlowDesignerContext);
    if (!ctx) {
        throw new Error('useFlowDesigner must be used within a FlowDesigner');
    }
    return ctx;
}

export default FlowDesignerContext;
