import type { TreemapNode } from '../../../../components/treemap';
import type { BundleReportData, BundleReportModule, BundleReportPackage, BundleReportSizeMode } from '../report-types';
import { sizeOf } from './report-format';

export type ReportRowKind = 'package' | 'folder' | 'module' | 'file' | 'group';

export interface ReportRow {
    id: string;
    name: string;
    kind: ReportRowKind;
    size: number;
    share: number;
    detail: string;
    moduleId: number | null;
    children?: ReportRow[];
}

export interface ChainStep {
    moduleId: number;
    dynamic: boolean;
}

export interface FluxoGroupSummary {
    name: string;
    js: number;
    css: number;
    total: number;
    moduleIds: number[];
    importedByApp: boolean;
    usedBy: string[];
}

interface PathNode {
    name: string;
    size: number;
    moduleId: number | null;
    children: Map<string, PathNode>;
}

const entryGroupPrefix = 'Entry ';

const normalizeName = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, '');

const createPathNode = (name: string, moduleId: number | null): PathNode => ({ name, size: 0, moduleId, children: new Map() });

const collapseSingleFolders = (node: PathNode): PathNode => {
    const children = new Map<string, PathNode>();
    for (const [key, child] of node.children) children.set(key, collapseSingleFolders(child));
    node.children = children;
    if (node.moduleId === null && node.children.size === 1) {
        const only = [...node.children.values()][0];
        if (only.moduleId === null && node.name !== '') {
            return { ...only, name: `${node.name}/${only.name}` };
        }
    }
    return node;
};

export const buildPathTree = (modules: BundleReportModule[], mode: BundleReportSizeMode): PathNode => {
    const root = createPathNode('', null);
    for (const module of modules) {
        const size = sizeOf(module.sizes, mode);
        if (size <= 0) continue;
        const segments = module.path.split('/').filter((segment) => segment !== '');
        let current = root;
        current.size += size;
        segments.slice(0, -1).forEach((segment) => {
            const key = `d:${segment}`;
            let next = current.children.get(key);
            if (!next) {
                next = createPathNode(segment, null);
                current.children.set(key, next);
            }
            next.size += size;
            current = next;
        });
        const leaf = createPathNode(segments[segments.length - 1] ?? module.path, module.id);
        leaf.size = size;
        current.children.set(`m:${module.id}`, leaf);
    }
    return collapseSingleFolders(root);
};

const sortedChildren = (node: PathNode): PathNode[] => [...node.children.values()].sort((a, b) => b.size - a.size);

export const pathTreeToTreemap = (node: PathNode, idPrefix: string): TreemapNode[] =>
    sortedChildren(node).map((child, index) => {
        const id = child.moduleId !== null ? `${idPrefix}/m${child.moduleId}` : `${idPrefix}/d${index}`;
        return child.moduleId !== null
            ? { id, label: child.name, value: child.size }
            : { id, label: child.name, children: pathTreeToTreemap(child, id) };
    });

export const pathTreeToRows = (node: PathNode, idPrefix: string, total: number, describe: (moduleId: number) => string): ReportRow[] =>
    sortedChildren(node).map((child, index) => {
        const id = child.moduleId !== null ? `${idPrefix}/m${child.moduleId}` : `${idPrefix}/d${index}`;
        const share = total > 0 ? child.size / total : 0;
        if (child.moduleId !== null) {
            return { id, name: child.name, kind: 'module', size: child.size, share, detail: describe(child.moduleId), moduleId: child.moduleId };
        }
        return {
            id,
            name: child.name,
            kind: 'folder',
            size: child.size,
            share,
            detail: `${child.children.size} item${child.children.size === 1 ? '' : 's'}`,
            moduleId: null,
            children: pathTreeToRows(child, id, total, describe),
        };
    });

export const duplicatePackageNames = (packages: BundleReportPackage[]): Set<string> => {
    const counts = new Map<string, number>();
    for (const pkg of packages) counts.set(pkg.name, (counts.get(pkg.name) ?? 0) + 1);
    return new Set([...counts].filter(([, count]) => count > 1).map(([name]) => name));
};

export const packageLabel = (pkg: BundleReportPackage, duplicates: Set<string>): string => {
    if (pkg.kind === 'app') return `${pkg.name} (your code)`;
    if (duplicates.has(pkg.name) && pkg.version) return `${pkg.name}@${pkg.version}`;
    return pkg.name;
};

export const modulesByPackage = (modules: BundleReportModule[]): Map<number, BundleReportModule[]> => {
    const result = new Map<number, BundleReportModule[]>();
    for (const module of modules) {
        const list = result.get(module.packageId) ?? [];
        list.push(module);
        result.set(module.packageId, list);
    }
    return result;
};

export const packageTotals = (modules: BundleReportModule[], mode: BundleReportSizeMode): Map<number, number> => {
    const totals = new Map<number, number>();
    for (const module of modules) totals.set(module.packageId, (totals.get(module.packageId) ?? 0) + sizeOf(module.sizes, mode));
    return totals;
};

export const findImportChain = (modules: BundleReportModule[], moduleId: number): ChainStep[] => {
    const next = new Map<number, ChainStep>();
    const queue: number[] = [moduleId];
    const visited = new Set<number>([moduleId]);
    let start: number | null = null;
    while (queue.length > 0) {
        const current = queue.shift() as number;
        const module = modules[current];
        if (module.isEntry || (module.importers.length === 0 && module.dynamicImporters.length === 0)) {
            start = current;
            break;
        }
        const links: ChainStep[] = [
            ...module.importers.map((id) => ({ moduleId: id, dynamic: false })),
            ...module.dynamicImporters.map((id) => ({ moduleId: id, dynamic: true })),
        ];
        for (const link of links) {
            if (visited.has(link.moduleId)) continue;
            visited.add(link.moduleId);
            next.set(link.moduleId, { moduleId: current, dynamic: link.dynamic });
            queue.push(link.moduleId);
        }
    }
    if (start === null) return [{ moduleId, dynamic: false }];
    const chain: ChainStep[] = [];
    let cursor: number | null = start;
    while (cursor !== null) {
        const link = next.get(cursor);
        chain.push({ moduleId: cursor, dynamic: link?.dynamic ?? false });
        cursor = link ? link.moduleId : null;
    }
    return chain;
};

export const buildFluxoGroups = (data: BundleReportData, mode: BundleReportSizeMode): FluxoGroupSummary[] => {
    const groups = new Map<string, FluxoGroupSummary>();
    const { modules, packages } = data;

    const usersOf = (module: BundleReportModule, ownGroup: string, visited: Set<number>, users: Set<string>): boolean => {
        let byApp = false;
        for (const importerId of [...module.importers, ...module.dynamicImporters]) {
            if (visited.has(importerId)) continue;
            visited.add(importerId);
            const importer = modules[importerId];
            const pkg = packages[importer.packageId];
            if (pkg.kind === 'app') {
                byApp = true;
            } else if (importer.fluxoGroup?.startsWith(entryGroupPrefix)) {
                byApp = usersOf(importer, ownGroup, visited, users) || byApp;
            } else if (importer.fluxoGroup) {
                if (importer.fluxoGroup !== ownGroup) users.add(importer.fluxoGroup);
            } else if (pkg.kind === 'package') {
                users.add(pkg.name);
            }
        }
        return byApp;
    };

    for (const module of modules) {
        if (!module.fluxoGroup || module.fluxoGroup.startsWith(entryGroupPrefix)) continue;
        const group = groups.get(module.fluxoGroup) ?? {
            name: module.fluxoGroup,
            js: 0,
            css: 0,
            total: 0,
            moduleIds: [],
            importedByApp: false,
            usedBy: [],
        };
        const size = sizeOf(module.sizes, mode);
        if (module.kind === 'css') group.css += size;
        else group.js += size;
        group.total += size;
        group.moduleIds.push(module.id);
        groups.set(module.fluxoGroup, group);
    }

    const importedNames = new Set(data.fluxoImports.map(normalizeName));

    for (const group of groups.values()) {
        const users = new Set<string>();
        const visited = new Set<number>(group.moduleIds);
        let reachedFromApp = false;
        for (const moduleId of group.moduleIds) {
            if (usersOf(modules[moduleId], group.name, visited, users)) reachedFromApp = true;
        }
        group.importedByApp = importedNames.has(normalizeName(group.name)) || (reachedFromApp && users.size === 0);
        group.usedBy = [...users].sort();
    }

    return [...groups.values()].filter((group) => group.total > 0).sort((a, b) => b.total - a.total);
};

export const moduleDisplayName = (data: BundleReportData, moduleId: number, duplicates: Set<string>): string => {
    const module = data.modules[moduleId];
    const pkg = data.packages[module.packageId];
    if (pkg.kind === 'app') return module.path;
    return `${packageLabel(pkg, duplicates)} › ${module.path}`;
};
