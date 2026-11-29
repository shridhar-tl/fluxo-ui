import {
    FlowConnection,
    FlowEdge,
    FlowFieldDefinition,
    FlowId,
    FlowIssue,
    FlowNode,
    FlowNodeDataRecord,
    FlowNodeTypeDefinition,
    FlowPoint,
    FlowPort,
    FlowValue,
} from './flow-types';

export type FlowTypeMap = Map<string, FlowNodeTypeDefinition>;
type FlowIdFactory = (kind: 'node' | 'edge') => string;

const defaultPorts: FlowPort[] = [{ id: 'out' }];
let idCounter = 0;

export const emptyFlowValue: FlowValue = { nodes: [], edges: [] };

export const defaultFlowCategory = 'Steps';

export function createFlowId(kind: 'node' | 'edge'): string {
    idCounter += 1;
    const random =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID().slice(0, 8)
            : Math.random().toString(36).slice(2, 10);
    return `${kind}-${Date.now().toString(36)}-${idCounter.toString(36)}-${random}`;
}

export function buildTypeMap(nodeTypes: FlowNodeTypeDefinition[]): FlowTypeMap {
    const map: FlowTypeMap = new Map();
    nodeTypes.forEach((def) => map.set(def.type, def));
    return map;
}

export function getOutputPorts(definition: FlowNodeTypeDefinition | undefined, node: FlowNode): FlowPort[] {
    if (!definition || definition.outputs === undefined) return defaultPorts;
    if (typeof definition.outputs === 'function') return definition.outputs(node);
    return definition.outputs;
}

export function hasInput(definition: FlowNodeTypeDefinition | undefined): boolean {
    return definition?.inputs !== false;
}

export function cloneData<T>(data: T): T {
    if (data === undefined || data === null) return data;
    if (typeof structuredClone === 'function') {
        try {
            return structuredClone(data);
        } catch {
            return JSON.parse(JSON.stringify(data)) as T;
        }
    }
    return JSON.parse(JSON.stringify(data)) as T;
}

function resolveDefaultData(definition: FlowNodeTypeDefinition | undefined): FlowNodeDataRecord {
    if (!definition?.defaultData) return {};
    const data = typeof definition.defaultData === 'function' ? definition.defaultData() : definition.defaultData;
    return cloneData(data);
}

export function createNode(
    definition: FlowNodeTypeDefinition,
    id: FlowId,
    options: { position?: FlowPoint; data?: FlowNodeDataRecord; label?: string } = {},
): FlowNode {
    return {
        id,
        type: definition.type,
        label: options.label ?? definition.defaultLabel ?? definition.label,
        position: options.position,
        data: { ...resolveDefaultData(definition), ...(options.data ?? {}) },
    };
}

export function getNodeLabel(node: FlowNode | undefined, typeMap: FlowTypeMap): string {
    if (!node) return '';
    return node.label || typeMap.get(node.type)?.label || node.type;
}

function countByType(value: FlowValue, type: string): number {
    return value.nodes.reduce((count, node) => (node.type === type ? count + 1 : count), 0);
}

export function canAddType(value: FlowValue, definition: FlowNodeTypeDefinition): boolean {
    if (definition.maxInstances === undefined) return true;
    return countByType(value, definition.type) < definition.maxInstances;
}

export function isNodeDeletable(node: FlowNode, typeMap: FlowTypeMap): boolean {
    if (node.locked) return false;
    if (node.deletable === false) return false;
    return typeMap.get(node.type)?.deletable !== false;
}

export function isNodeDuplicable(node: FlowNode, typeMap: FlowTypeMap, value: FlowValue): boolean {
    const definition = typeMap.get(node.type);
    if (!definition) return true;
    if (definition.duplicable === false) return false;
    return canAddType(value, definition);
}

export function getEdgesFromPort(value: FlowValue, nodeId: FlowId, portId: string): FlowEdge[] {
    return value.edges.filter((edge) => edge.source === nodeId && (edge.sourcePort ?? defaultPorts[0].id) === portId);
}

export function getPortOf(edge: FlowEdge): string {
    return edge.sourcePort ?? defaultPorts[0].id;
}

export function pruneEdges(value: FlowValue, typeMap: FlowTypeMap): FlowValue {
    const nodeMap = new Map(value.nodes.map((node) => [node.id, node]));
    const seen = new Set<string>();
    let changed = false;
    const edges = value.edges.filter((edge) => {
        const source = nodeMap.get(edge.source);
        const target = nodeMap.get(edge.target);
        if (!source || !target) {
            changed = true;
            return false;
        }
        const ports = getOutputPorts(typeMap.get(source.type), source);
        if (!ports.some((port) => port.id === getPortOf(edge))) {
            changed = true;
            return false;
        }
        if (!hasInput(typeMap.get(target.type))) {
            changed = true;
            return false;
        }
        const key = `${edge.source}|${getPortOf(edge)}|${edge.target}`;
        if (seen.has(key)) {
            changed = true;
            return false;
        }
        seen.add(key);
        return true;
    });
    return changed ? { nodes: value.nodes, edges } : value;
}

export function isReachable(value: FlowValue, fromId: FlowId, toId: FlowId): boolean {
    if (fromId === toId) return true;
    const adjacency = buildAdjacency(value);
    const visited = new Set<FlowId>([fromId]);
    const stack = [fromId];
    while (stack.length) {
        const current = stack.pop() as FlowId;
        for (const next of adjacency.get(current) ?? []) {
            if (next === toId) return true;
            if (!visited.has(next)) {
                visited.add(next);
                stack.push(next);
            }
        }
    }
    return false;
}

function buildAdjacency(value: FlowValue): Map<FlowId, FlowId[]> {
    const adjacency = new Map<FlowId, FlowId[]>();
    value.edges.forEach((edge) => {
        const list = adjacency.get(edge.source);
        if (list) list.push(edge.target);
        else adjacency.set(edge.source, [edge.target]);
    });
    return adjacency;
}

interface FlowConnectOptions {
    allowSelfLoops: boolean;
    allowCycles: boolean;
    isValidConnection?: (connection: FlowConnection, value: FlowValue) => boolean;
}

export function canConnect(value: FlowValue, connection: FlowConnection, typeMap: FlowTypeMap, options: FlowConnectOptions): boolean {
    const source = value.nodes.find((node) => node.id === connection.source);
    const target = value.nodes.find((node) => node.id === connection.target);
    if (!source || !target) return false;
    if (!options.allowSelfLoops && source.id === target.id) return false;
    if (!hasInput(typeMap.get(target.type))) return false;
    const ports = getOutputPorts(typeMap.get(source.type), source);
    if (!ports.some((port) => port.id === connection.sourcePort)) return false;
    const duplicate = value.edges.some(
        (edge) => edge.source === source.id && getPortOf(edge) === connection.sourcePort && edge.target === target.id,
    );
    if (duplicate) return false;
    if (!options.allowCycles && source.id !== target.id && isReachable(value, target.id, source.id)) return false;
    if (options.isValidConnection && !options.isValidConnection(connection, value)) return false;
    return true;
}

function getOverflowEdges(existing: FlowEdge[], maxConnections: number): FlowEdge[] {
    return maxConnections > 0 && existing.length >= maxConnections ? existing.slice(0, existing.length - maxConnections + 1) : [];
}

function getPortCapacity(value: FlowValue, nodeId: FlowId, portId: string, typeMap: FlowTypeMap): number {
    const node = value.nodes.find((n) => n.id === nodeId);
    const port = node ? getOutputPorts(typeMap.get(node.type), node).find((p) => p.id === portId) : undefined;
    return port?.maxConnections ?? 1;
}

export function isPortFull(value: FlowValue, nodeId: FlowId, portId: string, typeMap: FlowTypeMap): boolean {
    const capacity = getPortCapacity(value, nodeId, portId, typeMap);
    return capacity > 0 && getEdgesFromPort(value, nodeId, portId).length >= capacity;
}

export function canHealOnDetach(value: FlowValue, nodeId: FlowId, typeMap: FlowTypeMap): boolean {
    const node = value.nodes.find((n) => n.id === nodeId);
    if (!node) return false;
    if (getOutputPorts(typeMap.get(node.type), node).length > 1) return false;
    return value.edges.filter((edge) => edge.source === nodeId && edge.target !== nodeId).length <= 1;
}

export function addConnection(
    value: FlowValue,
    connection: FlowConnection,
    typeMap: FlowTypeMap,
    createId: FlowIdFactory,
    options: FlowConnectOptions,
): { value: FlowValue; edge: FlowEdge; removed: FlowEdge[] } | null {
    if (!canConnect(value, connection, typeMap, options)) return null;
    const source = value.nodes.find((node) => node.id === connection.source) as FlowNode;
    const port = getOutputPorts(typeMap.get(source.type), source).find((p) => p.id === connection.sourcePort);
    const maxConnections = port?.maxConnections ?? 1;
    const existing = getEdgesFromPort(value, connection.source, connection.sourcePort);
    const removed = getOverflowEdges(existing, maxConnections);
    const removedIds = new Set(removed.map((edge) => edge.id));
    const edge: FlowEdge = {
        id: createId('edge'),
        source: connection.source,
        sourcePort: connection.sourcePort,
        target: connection.target,
    };
    return {
        value: { nodes: value.nodes, edges: [...value.edges.filter((e) => !removedIds.has(e.id)), edge] },
        edge,
        removed,
    };
}

export function removeNodes(value: FlowValue, ids: FlowId[]): FlowValue {
    const set = new Set(ids);
    return {
        nodes: value.nodes.filter((node) => !set.has(node.id)),
        edges: value.edges.filter((edge) => !set.has(edge.source) && !set.has(edge.target)),
    };
}

export function removeEdges(value: FlowValue, ids: FlowId[]): FlowValue {
    const set = new Set(ids);
    return { nodes: value.nodes, edges: value.edges.filter((edge) => !set.has(edge.id)) };
}

export function updateNodeInValue(value: FlowValue, id: FlowId, patch: Partial<FlowNode>): FlowValue {
    return {
        nodes: value.nodes.map((node) => (node.id === id ? { ...node, ...patch, id: node.id } : node)),
        edges: value.edges,
    };
}

export function updateEdgeInValue(value: FlowValue, id: FlowId, patch: Partial<FlowEdge>): FlowValue {
    return {
        nodes: value.nodes,
        edges: value.edges.map((edge) => (edge.id === id ? { ...edge, ...patch, id: edge.id } : edge)),
    };
}

export function insertNodeOnEdge(
    value: FlowValue,
    edgeId: FlowId,
    node: FlowNode,
    typeMap: FlowTypeMap,
    createId: FlowIdFactory,
): FlowValue {
    const edge = value.edges.find((e) => e.id === edgeId);
    const nodes = value.nodes.some((n) => n.id === node.id) ? value.nodes : [...value.nodes, node];
    const definition = typeMap.get(node.type);
    if (!edge || !hasInput(definition)) return { nodes, edges: value.edges };
    const ports = getOutputPorts(definition, node);
    const edges = value.edges.filter((e) => e.id !== edgeId);
    edges.push({ id: createId('edge'), source: edge.source, sourcePort: edge.sourcePort, target: node.id, label: edge.label });
    if (ports.length > 0 && edge.target !== node.id && getEdgesFromPort({ nodes, edges }, node.id, ports[0].id).length === 0) {
        edges.push({ id: createId('edge'), source: node.id, sourcePort: ports[0].id, target: edge.target });
    }
    return { nodes, edges };
}

export function appendNodeToPort(
    value: FlowValue,
    sourceId: FlowId,
    portId: string,
    node: FlowNode,
    typeMap: FlowTypeMap,
    createId: FlowIdFactory,
): FlowValue {
    const nodes = value.nodes.some((n) => n.id === node.id) ? value.nodes : [...value.nodes, node];
    if (!hasInput(typeMap.get(node.type))) return { nodes, edges: value.edges };
    const existing = getEdgesFromPort(value, sourceId, portId);
    const removeIds = new Set(getOverflowEdges(existing, getPortCapacity(value, sourceId, portId, typeMap)).map((e) => e.id));
    return {
        nodes,
        edges: [
            ...value.edges.filter((e) => !removeIds.has(e.id)),
            { id: createId('edge'), source: sourceId, sourcePort: portId, target: node.id },
        ],
    };
}

export function detachNode(value: FlowValue, nodeId: FlowId, typeMap: FlowTypeMap, createId: FlowIdFactory): FlowValue {
    const node = value.nodes.find((n) => n.id === nodeId);
    if (!node) return value;
    const incoming = value.edges.filter((edge) => edge.target === nodeId && edge.source !== nodeId);
    if (!canHealOnDetach(value, nodeId, typeMap)) {
        const incomingIds = new Set(incoming.map((edge) => edge.id));
        return { nodes: value.nodes, edges: value.edges.filter((edge) => !incomingIds.has(edge.id)) };
    }
    const continuation = value.edges.find((edge) => edge.source === nodeId && edge.target !== nodeId);
    const remaining = value.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId);
    if (continuation) {
        incoming.forEach((edge) => {
            const duplicate = remaining.some(
                (e) => e.source === edge.source && getPortOf(e) === getPortOf(edge) && e.target === continuation.target,
            );
            if (!duplicate) {
                remaining.push({ id: createId('edge'), source: edge.source, sourcePort: edge.sourcePort, target: continuation.target, label: edge.label });
            }
        });
    }
    return { nodes: value.nodes, edges: remaining };
}

export function cloneSubgraph(
    value: FlowValue,
    ids: FlowId[],
    createId: FlowIdFactory,
    offset: FlowPoint,
    typeMap: FlowTypeMap,
    target: FlowValue = value,
): { nodes: FlowNode[]; edges: FlowEdge[] } {
    const idMap = new Map<FlowId, FlowId>();
    const counts = new Map<string, number>();
    const nodes: FlowNode[] = [];
    value.nodes
        .filter((node) => ids.includes(node.id))
        .forEach((node) => {
            const definition = typeMap.get(node.type);
            if (definition?.maxInstances !== undefined) {
                const used = countByType(target, node.type) + (counts.get(node.type) ?? 0);
                if (used >= definition.maxInstances) return;
                counts.set(node.type, (counts.get(node.type) ?? 0) + 1);
            }
            if (definition?.duplicable === false) return;
            const id = createId('node');
            idMap.set(node.id, id);
            nodes.push({
                ...node,
                id,
                locked: false,
                data: cloneData(node.data),
                position: node.position ? { x: node.position.x + offset.x, y: node.position.y + offset.y } : undefined,
            });
        });
    const edges = value.edges
        .filter((edge) => idMap.has(edge.source) && idMap.has(edge.target))
        .map((edge) => ({ ...edge, id: createId('edge'), source: idMap.get(edge.source) as FlowId, target: idMap.get(edge.target) as FlowId }));
    return { nodes, edges };
}

function isEmptyValue(fieldValue: unknown): boolean {
    if (fieldValue === undefined || fieldValue === null) return true;
    if (typeof fieldValue === 'string') return fieldValue.trim() === '';
    if (Array.isArray(fieldValue)) return fieldValue.length === 0;
    return false;
}

function validateFields(fields: FlowFieldDefinition[], data: FlowNodeDataRecord, node: FlowNode, prefix: string): string[] {
    const messages: string[] = [];
    fields.forEach((field) => {
        if (field.visible && !field.visible(data)) return;
        const fieldValue = data[field.name];
        if (field.type === 'list') {
            const items = Array.isArray(fieldValue) ? (fieldValue as FlowNodeDataRecord[]) : [];
            if (field.minItems !== undefined && items.length < field.minItems) {
                messages.push(`${prefix}${field.label} needs at least ${field.minItems} item${field.minItems === 1 ? '' : 's'}`);
            }
            if (field.itemFields) {
                items.forEach((item, index) => {
                    messages.push(
                        ...validateFields(field.itemFields as FlowFieldDefinition[], item, node, `${prefix}${field.itemLabel ?? 'Item'} ${index + 1}: `),
                    );
                });
            }
            return;
        }
        if (field.required && isEmptyValue(fieldValue)) {
            messages.push(`${prefix}${field.label} is required`);
        }
        const custom = field.validate?.(fieldValue, data);
        if (custom) messages.push(`${prefix}${custom}`);
        if (field.type === 'number' && typeof fieldValue === 'number') {
            if (field.min !== undefined && fieldValue < field.min) messages.push(`${prefix}${field.label} must be at least ${field.min}`);
            if (field.max !== undefined && fieldValue > field.max) messages.push(`${prefix}${field.label} must be at most ${field.max}`);
        }
    });
    return messages;
}

export function validateFlow(
    value: FlowValue,
    typeMap: FlowTypeMap,
    custom?: (value: FlowValue) => FlowIssue[],
): FlowIssue[] {
    const issues: FlowIssue[] = [];
    typeMap.forEach((definition) => {
        const count = countByType(value, definition.type);
        if (definition.minInstances !== undefined && count < definition.minInstances) {
            issues.push({ message: `The flow needs at least ${definition.minInstances} "${definition.label}" step${definition.minInstances === 1 ? '' : 's'}` });
        }
        if (definition.maxInstances !== undefined && count > definition.maxInstances) {
            issues.push({ message: `The flow allows at most ${definition.maxInstances} "${definition.label}" step${definition.maxInstances === 1 ? '' : 's'}` });
        }
    });

    const entries = value.nodes.filter((node) => !hasInput(typeMap.get(node.type)));
    const reachable = new Set<FlowId>();
    if (entries.length) {
        const adjacency = buildAdjacency(value);
        const stack = entries.map((node) => node.id);
        stack.forEach((id) => reachable.add(id));
        while (stack.length) {
            const current = stack.pop() as FlowId;
            for (const next of adjacency.get(current) ?? []) {
                if (!reachable.has(next)) {
                    reachable.add(next);
                    stack.push(next);
                }
            }
        }
    }

    value.nodes.forEach((node) => {
        const definition = typeMap.get(node.type);
        if (!definition) {
            issues.push({ nodeId: node.id, message: `Unknown step type "${node.type}"` });
            return;
        }
        if (entries.length && !reachable.has(node.id)) {
            issues.push({ nodeId: node.id, message: 'This step can never be reached' });
        }
        if (definition.fields) {
            validateFields(definition.fields, node.data ?? {}, node, '').forEach((message) => issues.push({ nodeId: node.id, message }));
        }
        if (definition.validate) {
            definition.validate(node, value).forEach((message) => issues.push({ nodeId: node.id, message }));
        }
    });

    if (custom) issues.push(...custom(value));
    return issues;
}

export function groupIssuesByNode(issues: FlowIssue[]): Map<FlowId, string[]> {
    const map = new Map<FlowId, string[]>();
    issues.forEach((issue) => {
        if (!issue.nodeId) return;
        const list = map.get(issue.nodeId);
        if (list) list.push(issue.message);
        else map.set(issue.nodeId, [issue.message]);
    });
    return map;
}

export function matchesNodeType(definition: FlowNodeTypeDefinition, query: string): boolean {
    if (!query) return true;
    const needle = query.toLowerCase();
    return [definition.label, definition.description ?? '', definition.category ?? '', ...(definition.keywords ?? [])].some((text) =>
        text.toLowerCase().includes(needle),
    );
}

export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export function snap(value: number, grid: number): number {
    return Math.round(value / grid) * grid;
}

export function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    const tag = target.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag === 'INPUT') {
        const type = (target as HTMLInputElement).type;
        return type !== 'checkbox' && type !== 'radio' && type !== 'button';
    }
    return !!target.closest('[role="textbox"], [role="combobox"], [role="listbox"]');
}

function samePoint(a: FlowPoint | undefined, b: FlowPoint | undefined): boolean {
    if (a === b) return true;
    return !!a && !!b && a.x === b.x && a.y === b.y;
}

function shallowEqual<T extends object>(a: T, b: T, compare: (key: keyof T, left: unknown, right: unknown) => boolean): boolean {
    if (a === b) return true;
    const keysA = Object.keys(a) as (keyof T)[];
    const keysB = Object.keys(b) as (keyof T)[];
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && compare(key, a[key], b[key]));
}

function sameNode(a: FlowNode, b: FlowNode): boolean {
    return shallowEqual(a, b, (key, left, right) =>
        key === 'position' ? samePoint(left as FlowPoint | undefined, right as FlowPoint | undefined) : left === right,
    );
}

function sameEdge(a: FlowEdge, b: FlowEdge): boolean {
    return shallowEqual(a, b, (_key, left, right) => left === right);
}

export function sameValue(a: FlowValue, b: FlowValue): boolean {
    if (a === b) return true;
    if (a.nodes.length !== b.nodes.length || a.edges.length !== b.edges.length) return false;
    return a.nodes.every((node, index) => sameNode(node, b.nodes[index])) && a.edges.every((edge, index) => sameEdge(edge, b.edges[index]));
}

export function issuesKey(issues: FlowIssue[] | null): string {
    if (!issues) return '';
    return issues.map((issue) => `${issue.nodeId ?? ''}\u0001${issue.edgeId ?? ''}\u0001${issue.message}`).join('\u0002');
}
