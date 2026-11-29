import { CSSProperties, ReactNode } from 'react';

export type FlowId = string;
export type FlowLayoutMode = 'free' | 'pipeline';
export type FlowDirection = 'vertical' | 'horizontal';
export type FlowEdgeType = 'bezier' | 'smoothstep' | 'step' | 'straight';
export type FlowBackground = 'dots' | 'lines' | 'cross' | 'none';
export type FlowPortSide = 'top' | 'right' | 'bottom' | 'left';
export type FlowValidationMode = 'live' | 'manual' | 'off';
export type FlowFieldType = 'text' | 'textarea' | 'number' | 'select' | 'multiselect' | 'chips' | 'switch' | 'list' | 'custom';

export interface FlowPoint {
    x: number;
    y: number;
}

export interface FlowViewport {
    x: number;
    y: number;
    zoom: number;
}

export interface FlowPort {
    id: string;
    label?: string;
    color?: string;
    maxConnections?: number;
}

export type FlowNodeDataRecord = Record<string, unknown>;

export interface FlowNode<TData extends FlowNodeDataRecord = FlowNodeDataRecord> {
    id: FlowId;
    type: string;
    label?: string;
    description?: string;
    position?: FlowPoint;
    data?: TData;
    color?: string;
    locked?: boolean;
    deletable?: boolean;
    collapsed?: boolean;
    className?: string;
}

export interface FlowEdge {
    id: FlowId;
    source: FlowId;
    sourcePort?: string;
    target: FlowId;
    label?: string;
    type?: FlowEdgeType;
    animated?: boolean;
    dashed?: boolean;
    color?: string;
}

export interface FlowValue<TData extends FlowNodeDataRecord = FlowNodeDataRecord> {
    nodes: FlowNode<TData>[];
    edges: FlowEdge[];
}

export interface FlowFieldOption {
    label: string;
    value: string | number;
}

export interface FlowFieldDefinition {
    name: string;
    label: string;
    type: FlowFieldType;
    placeholder?: string;
    helperText?: string;
    required?: boolean;
    options?: FlowFieldOption[];
    min?: number;
    max?: number;
    maxLength?: number;
    rows?: number;
    defaultValue?: unknown;
    itemFields?: FlowFieldDefinition[];
    itemLabel?: string;
    addLabel?: string;
    minItems?: number;
    maxItems?: number;
    visible?: (data: FlowNodeDataRecord) => boolean;
    validate?: (value: unknown, data: FlowNodeDataRecord) => string | undefined;
    render?: (context: FlowFieldRenderContext) => ReactNode;
}

export interface FlowFieldRenderContext {
    field: FlowFieldDefinition;
    value: unknown;
    data: FlowNodeDataRecord;
    id: string;
    readOnly: boolean;
    onChange: (value: unknown) => void;
}

export interface FlowNodeRenderContext {
    node: FlowNode;
    definition: FlowNodeTypeDefinition | undefined;
    selected: boolean;
    readOnly: boolean;
    errors: string[];
    updateData: (patch: FlowNodeDataRecord) => void;
}

export interface FlowNodeTypeDefinition {
    type: string;
    label: string;
    description?: string;
    category?: string;
    icon?: ReactNode;
    color?: string;
    keywords?: string[];
    inputs?: boolean;
    outputs?: FlowPort[] | ((node: FlowNode) => FlowPort[]);
    maxInstances?: number;
    minInstances?: number;
    deletable?: boolean;
    duplicable?: boolean;
    hidden?: boolean;
    width?: number;
    defaultLabel?: string;
    defaultData?: FlowNodeDataRecord | (() => FlowNodeDataRecord);
    fields?: FlowFieldDefinition[];
    summary?: (node: FlowNode) => ReactNode;
    render?: (context: FlowNodeRenderContext) => ReactNode;
    validate?: (node: FlowNode, value: FlowValue) => string[];
    className?: string;
}

export interface FlowConnection {
    source: FlowId;
    sourcePort: string;
    target: FlowId;
}

export interface FlowIssue {
    nodeId?: FlowId;
    edgeId?: FlowId;
    message: string;
}

export type FlowChangeType =
    | 'node-add'
    | 'node-insert'
    | 'node-move'
    | 'node-update'
    | 'node-delete'
    | 'node-duplicate'
    | 'node-relocate'
    | 'edge-add'
    | 'edge-update'
    | 'edge-delete'
    | 'paste'
    | 'layout'
    | 'undo'
    | 'redo'
    | 'replace';

export interface FlowChange {
    type: FlowChangeType;
    nodeIds?: FlowId[];
    edgeIds?: FlowId[];
}

export interface FlowSelection {
    nodeIds: FlowId[];
    edgeIds: FlowId[];
}

export interface FlowInspectorContext {
    node: FlowNode;
    definition: FlowNodeTypeDefinition | undefined;
    value: FlowValue;
    readOnly: boolean;
    errors: string[];
    updateNode: (patch: Partial<FlowNode>) => void;
    updateData: (patch: FlowNodeDataRecord) => void;
}

export interface FlowToolbarContext {
    zoom: number;
    canUndo: boolean;
    canRedo: boolean;
    zoomIn: () => void;
    zoomOut: () => void;
    fitView: () => void;
    undo: () => void;
    redo: () => void;
}

export interface FlowDesignerHandle {
    getValue: () => FlowValue;
    setValue: (value: FlowValue) => void;
    addNode: (type: string, options?: { position?: FlowPoint; data?: FlowNodeDataRecord; label?: string; connectFrom?: { nodeId: FlowId; port?: string } }) => FlowNode | null;
    updateNode: (id: FlowId, patch: Partial<FlowNode>) => void;
    removeNodes: (ids: FlowId[]) => void;
    connect: (connection: FlowConnection) => FlowEdge | null;
    removeEdges: (ids: FlowId[]) => void;
    select: (selection: Partial<FlowSelection>) => void;
    getSelection: () => FlowSelection;
    clearSelection: () => void;
    fitView: () => void;
    zoomIn: () => void;
    zoomOut: () => void;
    setViewport: (viewport: FlowViewport) => void;
    getViewport: () => FlowViewport;
    focusNode: (id: FlowId) => void;
    tidyUp: () => void;
    undo: () => void;
    redo: () => void;
    validate: () => FlowIssue[];
    toJSON: () => string;
}

export interface FlowDesignerProps {
    nodeTypes: FlowNodeTypeDefinition[];
    value?: FlowValue;
    defaultValue?: FlowValue;
    onChange?: (value: FlowValue, change: FlowChange) => void;

    layout?: FlowLayoutMode;
    direction?: FlowDirection;
    edgeType?: FlowEdgeType;
    background?: FlowBackground;
    gridSize?: number;
    snapToGrid?: boolean;
    height?: number | string;
    className?: string;
    style?: CSSProperties;
    ariaLabel?: string;

    readOnly?: boolean;
    connectable?: boolean;
    allowSelfLoops?: boolean;
    allowCycles?: boolean;
    showPalette?: boolean;
    showInspector?: boolean;
    showToolbar?: boolean;
    showMinimap?: boolean;
    showEdgeAddButtons?: boolean;
    paletteTitle?: string;
    paletteWidth?: number;
    inspectorWidth?: number;
    minZoom?: number;
    maxZoom?: number;
    defaultViewport?: FlowViewport;
    fitViewOnInit?: boolean;
    zoomOnScroll?: boolean;
    nodeWidth?: number;
    nodeSpacing?: number;
    rankSpacing?: number;
    validation?: FlowValidationMode;
    highlightPath?: FlowId[];
    emptyMessage?: ReactNode;

    isValidConnection?: (connection: FlowConnection, value: FlowValue) => boolean;
    validate?: (value: FlowValue) => FlowIssue[];
    createId?: (kind: 'node' | 'edge') => string;
    renderNodeContent?: (context: FlowNodeRenderContext) => ReactNode;
    renderInspector?: (context: FlowInspectorContext) => ReactNode;
    renderEdgeLabel?: (edge: FlowEdge) => ReactNode;
    toolbarStart?: ReactNode | ((context: FlowToolbarContext) => ReactNode);
    toolbarEnd?: ReactNode | ((context: FlowToolbarContext) => ReactNode);

    onNodeAdd?: (node: FlowNode) => void;
    onNodesDelete?: (nodes: FlowNode[]) => void;
    onConnect?: (edge: FlowEdge) => void;
    onEdgesDelete?: (edges: FlowEdge[]) => void;
    onNodeClick?: (node: FlowNode, event: React.MouseEvent) => void;
    onNodeDoubleClick?: (node: FlowNode, event: React.MouseEvent) => void;
    onEdgeClick?: (edge: FlowEdge, event: React.MouseEvent) => void;
    onSelectionChange?: (selection: FlowSelection) => void;
    onViewportChange?: (viewport: FlowViewport) => void;
    onValidate?: (issues: FlowIssue[]) => void;
}

export interface FlowPortGeometry {
    x: number;
    y: number;
    side: FlowPortSide;
}

export interface FlowNodeGeometry {
    width: number;
    height: number;
    input: FlowPortGeometry | null;
    outputs: Record<string, FlowPortGeometry>;
}

export interface FlowLayoutSlot {
    key: string;
    sourceId: FlowId;
    portId: string;
    label?: string;
    x: number;
    y: number;
}

export interface FlowLayoutResult {
    positions: Record<FlowId, FlowPoint>;
    slots: FlowLayoutSlot[];
}

export interface FlowEdgeRoute {
    edge: FlowEdge;
    path: string;
    mid: FlowPoint;
    start: FlowPoint;
    end: FlowPoint;
    startSide: FlowPortSide;
}

export interface FlowPickerRequest {
    anchor: FlowPoint;
    position?: FlowPoint;
    insertEdgeId?: FlowId;
    connectFrom?: { nodeId: FlowId; port: string };
}

export interface FlowMenuRequest {
    anchor: FlowPoint;
    nodeId?: FlowId;
    edgeId?: FlowId;
    worldPoint?: FlowPoint;
}

export interface FlowPaletteDragItem {
    nodeType: string;
}

export interface FlowNodeDragItem {
    nodeId: FlowId;
}
