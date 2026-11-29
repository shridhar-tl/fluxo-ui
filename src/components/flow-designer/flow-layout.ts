import { FlowDirection, FlowEdge, FlowId, FlowLayoutResult, FlowLayoutSlot, FlowNode, FlowPoint, FlowValue } from './flow-types';
import { FlowTypeMap, getOutputPorts, getPortOf, hasInput } from './flow-utils';

interface FlowLayoutOptions {
    direction: FlowDirection;
    nodeWidth: number;
    nodeHeight: number;
    nodeSpacing: number;
    rankSpacing: number;
    showSlots: boolean;
    origin?: FlowPoint;
}

export interface FlowSize {
    width: number;
    height: number;
}

interface TreeNodeItem {
    kind: 'node';
    id: FlowId;
    children: TreeItem[];
    breadth: number;
    depthSize: number;
    subtree: number;
    depth: number;
}

interface TreeSlotItem {
    kind: 'slot';
    sourceId: FlowId;
    portId: string;
    label?: string;
    children: TreeItem[];
    breadth: number;
    depthSize: number;
    subtree: number;
    depth: number;
}

type TreeItem = TreeNodeItem | TreeSlotItem;

const slotBreadth = 96;
const slotDepth = 32;

function orderRoots(value: FlowValue, typeMap: FlowTypeMap, incoming: Map<FlowId, number>): FlowNode[] {
    const roots = value.nodes.filter((node) => (incoming.get(node.id) ?? 0) === 0);
    return [...roots].sort((a, b) => {
        const aEntry = hasInput(typeMap.get(a.type)) ? 1 : 0;
        const bEntry = hasInput(typeMap.get(b.type)) ? 1 : 0;
        return aEntry - bEntry;
    });
}

export function computeFlowLayout(
    value: FlowValue,
    typeMap: FlowTypeMap,
    sizes: Map<FlowId, FlowSize>,
    options: FlowLayoutOptions,
): FlowLayoutResult {
    const vertical = options.direction === 'vertical';
    const nodeMap = new Map(value.nodes.map((node) => [node.id, node]));
    const edgesBySource = new Map<FlowId, FlowEdge[]>();
    const incoming = new Map<FlowId, number>();
    value.edges.forEach((edge) => {
        if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) return;
        const list = edgesBySource.get(edge.source);
        if (list) list.push(edge);
        else edgesBySource.set(edge.source, [edge]);
        if (edge.source !== edge.target) incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
    });

    const sizeOf = (id: FlowId): FlowSize => {
        const measured = sizes.get(id);
        if (measured) return measured;
        const definition = typeMap.get(nodeMap.get(id)?.type ?? '');
        return { width: definition?.width ?? options.nodeWidth, height: options.nodeHeight };
    };

    const visited = new Set<FlowId>();

    const build = (id: FlowId, depth: number): TreeNodeItem => {
        visited.add(id);
        const node = nodeMap.get(id) as FlowNode;
        const size = sizeOf(id);
        const item: TreeNodeItem = {
            kind: 'node',
            id,
            children: [],
            breadth: vertical ? size.width : size.height,
            depthSize: vertical ? size.height : size.width,
            subtree: 0,
            depth,
        };
        const ports = getOutputPorts(typeMap.get(node.type), node);
        const edges = edgesBySource.get(id) ?? [];
        ports.forEach((port) => {
            const portEdges = edges.filter((edge) => getPortOf(edge) === port.id);
            if (!portEdges.length) {
                if (options.showSlots) {
                    item.children.push({
                        kind: 'slot',
                        sourceId: id,
                        portId: port.id,
                        label: ports.length > 1 ? port.label ?? port.id : port.label,
                        children: [],
                        breadth: slotBreadth,
                        depthSize: slotDepth,
                        subtree: 0,
                        depth: depth + 1,
                    });
                }
                return;
            }
            portEdges.forEach((edge) => {
                if (!visited.has(edge.target)) item.children.push(build(edge.target, depth + 1));
            });
        });
        return item;
    };

    const forest: TreeNodeItem[] = [];
    orderRoots(value, typeMap, incoming).forEach((root) => {
        if (!visited.has(root.id)) forest.push(build(root.id, 0));
    });
    value.nodes.forEach((node) => {
        if (!visited.has(node.id)) forest.push(build(node.id, 0));
    });

    const rankSizes: number[] = [];
    const measure = (item: TreeItem): number => {
        rankSizes[item.depth] = Math.max(rankSizes[item.depth] ?? 0, item.depthSize);
        const childTotal = item.children.reduce((sum, child) => sum + measure(child), 0) + Math.max(0, item.children.length - 1) * options.nodeSpacing;
        item.subtree = Math.max(item.breadth, childTotal);
        return item.subtree;
    };
    forest.forEach(measure);

    const rankOffsets: number[] = [];
    let offset = 0;
    for (let i = 0; i < rankSizes.length; i += 1) {
        rankOffsets[i] = offset;
        offset += (rankSizes[i] ?? 0) + options.rankSpacing;
    }

    const positions: Record<FlowId, FlowPoint> = {};
    const slots: FlowLayoutSlot[] = [];
    const origin = options.origin ?? { x: 0, y: 0 };

    const place = (item: TreeItem, start: number): number => {
        let center = start + item.subtree / 2;
        if (item.children.length) {
            const childTotal = item.children.reduce((sum, child) => sum + child.subtree, 0) + (item.children.length - 1) * options.nodeSpacing;
            let cursor = start + (item.subtree - childTotal) / 2;
            const centers = item.children.map((child) => {
                const childCenter = place(child, cursor);
                cursor += child.subtree + options.nodeSpacing;
                return childCenter;
            });
            center = (centers[0] + centers[centers.length - 1]) / 2;
        }
        const rank = rankOffsets[item.depth];
        if (item.kind === 'node') {
            const breadthStart = center - item.breadth / 2;
            positions[item.id] = vertical
                ? { x: origin.x + breadthStart, y: origin.y + rank }
                : { x: origin.x + rank, y: origin.y + breadthStart };
        } else {
            const depthCenter = rank + slotDepth / 2;
            slots.push({
                key: `${item.sourceId}:${item.portId}`,
                sourceId: item.sourceId,
                portId: item.portId,
                label: item.label,
                x: vertical ? origin.x + center : origin.x + depthCenter,
                y: vertical ? origin.y + depthCenter : origin.y + center,
            });
        }
        return center;
    };

    let cursor = 0;
    forest.forEach((tree) => {
        place(tree, cursor);
        cursor += tree.subtree + options.nodeSpacing * 2;
    });

    return { positions, slots };
}
