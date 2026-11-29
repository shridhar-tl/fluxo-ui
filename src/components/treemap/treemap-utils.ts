import type { TreemapNode, TreemapNodeInfo, TreemapNodeKind, TreemapSort } from './treemap-types';

export interface TreemapItem<T = unknown> {
    key: string;
    label: string;
    value: number;
    colorValue: number | null;
    color?: string;
    disabled: boolean;
    depth: number;
    index: number;
    kind: TreemapNodeKind;
    parent: TreemapItem<T> | null;
    children: TreemapItem<T>[];
    source: TreemapNode<T> | null;
}

export interface TreemapTree<T = unknown> {
    root: TreemapItem<T>;
    byKey: Map<string, TreemapItem<T>>;
}

export interface NormalizeOptions<T> {
    rootLabel: string;
    sort: TreemapSort<T>;
    othersThreshold: number;
    othersLabel: string;
    showRemainder: boolean;
    remainderLabel: string;
}

export const rootKey = '__eui-treemap-root__';
const maxNesting = 64;

export const sanitizeValue = (value: number | null | undefined): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;

const sanitizeColorValue = (value: number | null | undefined): number | null =>
    typeof value === 'number' && Number.isFinite(value) ? value : null;

const compareItems = <T>(sort: TreemapSort<T>) => {
    if (sort === 'none') return null;
    if (sort === 'asc') return (a: TreemapItem<T>, b: TreemapItem<T>) => a.value - b.value || a.index - b.index;
    if (sort === 'desc') return (a: TreemapItem<T>, b: TreemapItem<T>) => b.value - a.value || a.index - b.index;
    return (a: TreemapItem<T>, b: TreemapItem<T>) => {
        if (!a.source || !b.source) return a.source ? -1 : b.source ? 1 : 0;
        return sort(a.source, b.source) || a.index - b.index;
    };
};

const weightedColorValue = <T>(children: TreemapItem<T>[]): number | null => {
    let weight = 0;
    let total = 0;
    children.forEach((child) => {
        if (child.colorValue === null || child.kind === 'remainder') return;
        weight += child.value;
        total += child.colorValue * child.value;
    });
    return weight > 0 ? total / weight : null;
};

const uniqueKey = (candidate: string, used: Set<string>): string => {
    if (!used.has(candidate)) {
        used.add(candidate);
        return candidate;
    }
    let suffix = 2;
    while (used.has(`${candidate}~${suffix}`)) suffix += 1;
    const key = `${candidate}~${suffix}`;
    used.add(key);
    return key;
};

const setDepth = <T>(item: TreemapItem<T>, depth: number) => {
    item.depth = depth;
    item.children.forEach((child) => setDepth(child, depth + 1));
};

const groupSmallChildren = <T>(parent: TreemapItem<T>, options: NormalizeOptions<T>, used: Set<string>) => {
    const threshold = options.othersThreshold;
    if (threshold <= 0 || parent.value <= 0) return;
    const small = parent.children.filter((child) => child.kind === 'node' && child.value / parent.value < threshold);
    if (small.length < 2) return;
    const smallSet = new Set(small);
    const other: TreemapItem<T> = {
        key: uniqueKey(`${parent.key}/__other__`, used),
        label: options.othersLabel,
        value: small.reduce((sum, child) => sum + child.value, 0),
        colorValue: weightedColorValue(small),
        disabled: false,
        depth: parent.depth + 1,
        index: parent.children.length,
        kind: 'other',
        parent,
        children: small,
        source: null,
    };
    small.forEach((child) => {
        child.parent = other;
        setDepth(child, other.depth + 1);
    });
    parent.children = [...parent.children.filter((child) => !smallSet.has(child)), other];
};

const buildItem = <T>(
    node: TreemapNode<T>,
    index: number,
    parent: TreemapItem<T>,
    options: NormalizeOptions<T>,
    used: Set<string>,
    ancestry: Set<TreemapNode<T>>,
): TreemapItem<T> | null => {
    if (!node || typeof node !== 'object' || ancestry.has(node)) return null;
    const baseKey = typeof node.id === 'string' && node.id.length > 0 ? node.id : `${parent.key === rootKey ? 'n' : parent.key}/${index}`;
    const item: TreemapItem<T> = {
        key: uniqueKey(baseKey, used),
        label: typeof node.label === 'string' ? node.label : String(node.label ?? ''),
        value: 0,
        colorValue: sanitizeColorValue(node.colorValue),
        color: node.color,
        disabled: Boolean(node.disabled),
        depth: parent.depth + 1,
        index,
        kind: 'node',
        parent,
        children: [],
        source: node,
    };
    const ownValue = sanitizeValue(node.value);
    if (Array.isArray(node.children) && node.children.length > 0 && item.depth < maxNesting) {
        ancestry.add(node);
        item.children = node.children
            .map((child, childIndex) => buildItem(child, childIndex, item, options, used, ancestry))
            .filter((child): child is TreemapItem<T> => child !== null && child.value > 0);
        ancestry.delete(node);
    }
    finalizeItem(item, ownValue, options, used);
    return item;
};

const finalizeItem = <T>(item: TreemapItem<T>, ownValue: number, options: NormalizeOptions<T>, used: Set<string>) => {
    if (item.children.length === 0) {
        item.value = ownValue;
        return;
    }
    const childSum = item.children.reduce((sum, child) => sum + child.value, 0);
    if (options.showRemainder && ownValue > childSum) {
        item.children.push({
            key: uniqueKey(`${item.key}/__remainder__`, used),
            label: options.remainderLabel,
            value: ownValue - childSum,
            colorValue: null,
            disabled: true,
            depth: item.depth + 1,
            index: item.children.length,
            kind: 'remainder',
            parent: item,
            children: [],
            source: null,
        });
        item.value = ownValue;
    } else {
        item.value = childSum;
    }
    if (item.colorValue === null) item.colorValue = weightedColorValue(item.children);
    const compare = compareItems(options.sort);
    if (compare) {
        const remainder = item.children.filter((child) => child.kind === 'remainder');
        item.children = [...item.children.filter((child) => child.kind !== 'remainder').sort(compare), ...remainder];
    }
    groupSmallChildren(item, options, used);
};

const indexTree = <T>(item: TreemapItem<T>, byKey: Map<string, TreemapItem<T>>) => {
    byKey.set(item.key, item);
    item.children.forEach((child) => indexTree(child, byKey));
};

export const normalizeTree = <T>(data: TreemapNode<T>[] | undefined, options: NormalizeOptions<T>): TreemapTree<T> => {
    const used = new Set<string>([rootKey]);
    const root: TreemapItem<T> = {
        key: rootKey,
        label: options.rootLabel,
        value: 0,
        colorValue: null,
        disabled: false,
        depth: 0,
        index: 0,
        kind: 'node',
        parent: null,
        children: [],
        source: null,
    };
    const ancestry = new Set<TreemapNode<T>>();
    root.children = (Array.isArray(data) ? data : [])
        .map((node, index) => buildItem(node, index, root, options, used, ancestry))
        .filter((child): child is TreemapItem<T> => child !== null && child.value > 0);
    finalizeItem(root, 0, { ...options, showRemainder: false }, used);
    const byKey = new Map<string, TreemapItem<T>>();
    indexTree(root, byKey);
    return { root, byKey };
};

export const ancestorsOf = <T>(item: TreemapItem<T>): TreemapItem<T>[] => {
    const result: TreemapItem<T>[] = [];
    let current = item.parent;
    while (current) {
        result.unshift(current);
        current = current.parent;
    }
    return result;
};

export const isAncestorOf = <T>(ancestor: TreemapItem<T>, item: TreemapItem<T>): boolean => {
    let current = item.parent;
    while (current) {
        if (current === ancestor) return true;
        current = current.parent;
    }
    return false;
};

export const publicId = (key: string): string | null => (key === rootKey ? null : key);

export const buildNodeInfo = <T>(item: TreemapItem<T>, total: number, viewDepth: number, color: string): TreemapNodeInfo<T> => {
    const ancestors = ancestorsOf(item).filter((ancestor) => ancestor.key !== rootKey);
    const parentValue = item.parent?.value ?? item.value;
    return {
        id: item.key,
        label: item.label,
        value: item.value,
        colorValue: item.colorValue,
        depth: item.depth,
        level: Math.max(1, item.depth - viewDepth),
        percentOfParent: parentValue > 0 ? item.value / parentValue : 0,
        percentOfTotal: total > 0 ? item.value / total : 0,
        path: [...ancestors.map((ancestor) => ancestor.label), item.label],
        ancestorIds: ancestors.map((ancestor) => ancestor.key),
        parentId: item.parent ? publicId(item.parent.key) : null,
        isLeaf: item.children.length === 0,
        kind: item.kind,
        childCount: item.children.length,
        color,
        node: item.source,
    };
};

const compactFormatter = typeof Intl !== 'undefined' ? new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }) : null;
const percentFormatter = typeof Intl !== 'undefined' ? new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 }) : null;

export const defaultFormatValue = (value: number): string => (compactFormatter ? compactFormatter.format(value) : String(Math.round(value * 10) / 10));

export const formatPercent = (ratio: number): string => (percentFormatter ? percentFormatter.format(ratio) : `${Math.round(ratio * 1000) / 10}%`);

export const resolveViewRoot = <T>(tree: TreemapTree<T>, id: string | null | undefined): TreemapItem<T> => {
    if (!id) return tree.root;
    const item = tree.byKey.get(id);
    if (!item || item.children.length === 0 || item.kind === 'remainder') return tree.root;
    return item;
};
