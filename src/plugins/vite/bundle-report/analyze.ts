import fs from 'fs';
import path from 'path';

import { byteLength, compressEstimate, compressExact, type CompressionSettings, type CompressedSizes } from './compression';
import { baseStylesGroup, fluxoGroupForPath } from './fluxo-groups';
import { createPackageResolver } from './package-resolver';
import type {
    BundleReportData,
    BundleReportFile,
    BundleReportFileKind,
    BundleReportFinding,
    BundleReportModule,
    BundleReportModuleKind,
    BundleReportPackage,
    BundleReportSizes,
    BundleReportThemeMode,
} from './report-types';

export interface CollectedModule {
    id: string;
    renderedLength: number;
    code: string | null;
}

export interface ModuleGraphNode {
    importers: string[];
    dynamicImporters: string[];
    isEntry: boolean;
}

export interface CollectedChunk {
    fileName: string;
    code: string;
    isEntry: boolean;
    isDynamicEntry: boolean;
    facadeModuleId: string | null;
    modules: CollectedModule[];
    importedCss: string[];
}

export interface CollectedAsset {
    fileName: string;
    source: string | Uint8Array;
    originalFileNames: string[];
}

export interface CollectedOutput {
    dir: string;
    chunks: CollectedChunk[];
    assets: CollectedAsset[];
}

export interface AnalyzeOptions {
    root: string;
    title: string | null;
    locale: string;
    theme: BundleReportThemeMode;
    viteVersion: string;
    generatedAt: string;
    compression: CompressionSettings;
    fluxoImports: string[];
}

interface WeightedPart {
    moduleId: string | null;
    syntheticPath: string | null;
    syntheticPackageSource: string | null;
    kind: BundleReportModuleKind;
    weight: number;
    sourceLength: number;
    estimate: CompressedSizes;
}

const fluxoPackageName = 'fluxo-ui';
const runtimePackageName = 'Bundler runtime';
const generatedPackageName = 'Generated files';
const cssModulePattern = /\.(?:css|scss|sass|less|styl|stylus|pcss|postcss|sss)$/;

const toPosix = (value: string): string => value.split(path.sep).join('/');

export const cleanModuleId = (id: string): string => id.replace(/^\0/, '').replace(/\?.*$/, '');

export const isCssModuleId = (id: string): boolean => cssModulePattern.test(cleanModuleId(id));

const fileKindFor = (fileName: string, isChunk: boolean): BundleReportFileKind => {
    if (isChunk) return 'js';
    if (fileName.endsWith('.css')) return 'css';
    if (fileName.endsWith('.html')) return 'html';
    if (/\.[cm]?js$/.test(fileName)) return 'js';
    return 'asset';
};

const distribute = (total: number, weights: number[]): number[] => {
    const sum = weights.reduce((acc, weight) => acc + weight, 0);
    if (sum <= 0 || total <= 0) return weights.map(() => 0);
    const exact = weights.map((weight) => (weight / sum) * total);
    const floored = exact.map(Math.floor);
    let remainder = total - floored.reduce((acc, value) => acc + value, 0);
    const order = exact.map((value, index) => ({ index, fraction: value - Math.floor(value) })).sort((a, b) => b.fraction - a.fraction);
    for (const { index } of order) {
        if (remainder <= 0) break;
        floored[index] += 1;
        remainder -= 1;
    }
    return floored;
};

const emptySizes = (): BundleReportSizes => ({ raw: 0, gzip: 0, brotli: 0 });

const addSizes = (target: BundleReportSizes, source: BundleReportSizes): void => {
    target.raw += source.raw;
    target.gzip += source.gzip;
    target.brotli += source.brotli;
};

export const analyzeBundle = (
    outputs: CollectedOutput[],
    cssSources: Map<string, string>,
    graph: Map<string, ModuleGraphNode>,
    options: AnalyzeOptions,
): BundleReportData => {
    const { root, compression } = options;
    const resolvePackage = createPackageResolver();
    const appPackage = resolvePackage(path.join(root, 'index.html'));
    const appRoot = appPackage?.root ?? root;

    const packages: BundleReportPackage[] = [
        { id: 0, name: appPackage?.name ?? path.basename(root), version: appPackage?.version ?? null, root: '.', kind: 'app', isFluxo: false },
        { id: 1, name: runtimePackageName, version: options.viteVersion, root: null, kind: 'runtime', isFluxo: false },
    ];
    const packageIdsByRoot = new Map<string, number>();
    let generatedPackageId: number | null = null;

    const generatedPackage = (): number => {
        if (generatedPackageId === null) {
            generatedPackageId = packages.length;
            packages.push({ id: generatedPackageId, name: generatedPackageName, version: null, root: null, kind: 'generated', isFluxo: false });
        }
        return generatedPackageId;
    };

    const packageForPath = (source: string): { packageId: number; displayPath: string } => {
        const cleaned = cleanModuleId(source);
        if (!path.isAbsolute(cleaned)) return { packageId: 1, displayPath: cleaned };
        const resolved = resolvePackage(cleaned);
        if (!resolved || resolved.root === appRoot) {
            return { packageId: 0, displayPath: toPosix(path.relative(root, cleaned)) };
        }
        let packageId = packageIdsByRoot.get(resolved.root);
        if (packageId === undefined) {
            packageId = packages.length;
            packageIdsByRoot.set(resolved.root, packageId);
            packages.push({
                id: packageId,
                name: resolved.name,
                version: resolved.version,
                root: toPosix(path.relative(root, resolved.root)) || '.',
                kind: 'package',
                isFluxo: resolved.name === fluxoPackageName,
            });
        }
        return { packageId, displayPath: toPosix(path.relative(resolved.root, cleaned)) };
    };

    const files: BundleReportFile[] = [];
    const modules: BundleReportModule[] = [];
    const moduleIndexById = new Map<string, number>();
    const moduleSourceIds = new Map<number, string>();
    const collectedById = new Map<string, CollectedModule>();
    const fluxoGroupsWithCode = new Set<string>();

    const pushParts = (fileId: number, fileSizes: BundleReportSizes, parts: WeightedPart[]) => {
        const raws = distribute(fileSizes.raw, parts.map((part) => part.weight));
        const gzips = distribute(fileSizes.gzip, parts.map((part) => part.estimate.gzip || part.weight));
        const brotlis = distribute(fileSizes.brotli, parts.map((part) => part.estimate.brotli || part.weight));
        parts.forEach((part, index) => {
            const source = part.moduleId ?? part.syntheticPackageSource;
            const { packageId, displayPath } = source ? packageForPath(source) : { packageId: generatedPackage(), displayPath: part.syntheticPath ?? '' };
            const moduleIndex = modules.length;
            modules.push({
                id: moduleIndex,
                path: displayPath || (part.syntheticPath ?? ''),
                packageId,
                fileId,
                kind: part.kind,
                sizes: { raw: raws[index], gzip: gzips[index], brotli: brotlis[index] },
                sourceLength: part.sourceLength,
                importers: [],
                dynamicImporters: [],
                isEntry: false,
                fluxoGroup: null,
            });
            if (part.moduleId) {
                moduleSourceIds.set(moduleIndex, part.moduleId);
                if (!moduleIndexById.has(part.moduleId)) moduleIndexById.set(part.moduleId, moduleIndex);
            }
        });
    };

    const addFile = (fileName: string, content: string | Uint8Array, kind: BundleReportFileKind, isEntry: boolean, isDynamicEntry: boolean): BundleReportFile => {
        const compressed = compressExact(content, compression);
        const file: BundleReportFile = {
            id: files.length,
            fileName,
            kind,
            isEntry,
            isDynamicEntry,
            sizes: { raw: byteLength(content), gzip: compressed.gzip, brotli: compressed.brotli },
        };
        files.push(file);
        return file;
    };

    const relativeFileName = (dir: string, fileName: string): string => toPosix(path.relative(root, path.join(dir, fileName)));

    const cssModulesByAsset = new Map<string, string[]>();
    const cssModulesInChunks = new Set<string>();

    for (const output of outputs) {
        for (const chunk of output.chunks) {
            const file = addFile(relativeFileName(output.dir, chunk.fileName), chunk.code, 'js', chunk.isEntry, chunk.isDynamicEntry);
            const parts: WeightedPart[] = [];
            const cssIds = chunk.modules.filter((module) => isCssModuleId(module.id)).map((module) => module.id);
            for (const module of chunk.modules) {
                collectedById.set(module.id, module);
                if (isCssModuleId(module.id)) continue;
                const hasCode = module.renderedLength > 0;
                parts.push({
                    moduleId: module.id,
                    syntheticPath: null,
                    syntheticPackageSource: null,
                    kind: 'js',
                    weight: hasCode ? module.renderedLength : 0,
                    sourceLength: module.renderedLength,
                    estimate: hasCode ? compressEstimate(module.code ?? '', compression) : { gzip: 0, brotli: 0 },
                });
            }
            const facadePart = chunk.facadeModuleId ? parts.find((part) => part.moduleId === chunk.facadeModuleId) : undefined;
            const wrapperOwners = facadePart ? [facadePart] : parts;
            if (!parts.some((part) => part.weight > 0) && wrapperOwners.length > 0) {
                for (const part of wrapperOwners) {
                    part.weight = 1;
                    part.estimate = { gzip: 1, brotli: 1 };
                }
            } else if (!parts.some((part) => part.weight > 0)) {
                parts.push({
                    moduleId: null,
                    syntheticPath: chunk.fileName,
                    syntheticPackageSource: chunk.facadeModuleId && !isCssModuleId(chunk.facadeModuleId) ? chunk.facadeModuleId : null,
                    kind: 'js',
                    weight: 1,
                    sourceLength: file.sizes.raw,
                    estimate: { gzip: 1, brotli: 1 },
                });
            }
            pushParts(file.id, file.sizes, parts);
            for (const cssFile of chunk.importedCss) {
                const key = relativeFileName(output.dir, cssFile);
                const list = cssModulesByAsset.get(key) ?? [];
                for (const cssId of cssIds) if (!list.includes(cssId)) list.push(cssId);
                cssModulesByAsset.set(key, list);
            }
            for (const cssId of cssIds) cssModulesInChunks.add(cssId);
        }
    }

    const assignedCss = new Set<string>();
    for (const list of cssModulesByAsset.values()) for (const id of list) assignedCss.add(id);

    for (const output of outputs) {
        for (const asset of output.assets) {
            const fileName = relativeFileName(output.dir, asset.fileName);
            const kind = fileKindFor(asset.fileName, false);
            const file = addFile(fileName, asset.source, kind, false, false);
            const parts: WeightedPart[] = [];
            if (kind === 'css') {
                let cssIds = (cssModulesByAsset.get(fileName) ?? []).filter((id) => cssSources.has(id));
                if (cssIds.length === 0) {
                    cssIds = [...cssModulesInChunks].filter((id) => cssSources.has(id) && !assignedCss.has(id));
                    for (const id of cssIds) assignedCss.add(id);
                }
                for (const id of cssIds) {
                    const css = cssSources.get(id) ?? '';
                    parts.push({
                        moduleId: id,
                        syntheticPath: null,
                        syntheticPackageSource: null,
                        kind: 'css',
                        weight: Math.max(css.length, 1),
                        sourceLength: css.length,
                        estimate: compressEstimate(css, compression),
                    });
                }
            }
            if (parts.length === 0) {
                const original = asset.originalFileNames.map((name) => path.resolve(root, name)).find((candidate) => fs.existsSync(candidate)) ?? null;
                parts.push({
                    moduleId: null,
                    syntheticPath: fileName,
                    syntheticPackageSource: original,
                    kind: kind === 'css' ? 'css' : 'asset',
                    weight: 1,
                    sourceLength: file.sizes.raw,
                    estimate: { gzip: 1, brotli: 1 },
                });
            }
            pushParts(file.id, file.sizes, parts);
        }
    }

    const resolveLinks = (sourceId: string, selfIndex: number) => {
        const staticLinks = new Set<number>();
        const dynamicLinks = new Set<number>();
        const visited = new Set<string>([sourceId]);
        const visit = (id: string, viaDynamic: boolean) => {
            const node = graph.get(id);
            if (!node) return;
            const step = (importerId: string, dynamic: boolean) => {
                if (visited.has(importerId)) return;
                visited.add(importerId);
                const index = moduleIndexById.get(importerId);
                if (index === undefined) {
                    visit(importerId, dynamic);
                } else if (index !== selfIndex) {
                    (dynamic ? dynamicLinks : staticLinks).add(index);
                }
            };
            for (const importerId of node.importers) step(importerId, viaDynamic);
            for (const importerId of node.dynamicImporters) step(importerId, true);
        };
        visit(sourceId, false);
        for (const index of staticLinks) dynamicLinks.delete(index);
        return { importers: [...staticLinks], dynamicImporters: [...dynamicLinks] };
    };

    for (const module of modules) {
        const sourceId = moduleSourceIds.get(module.id);
        if (!sourceId) continue;
        const links = resolveLinks(sourceId, module.id);
        module.isEntry = graph.get(sourceId)?.isEntry ?? false;
        module.importers = links.importers;
        module.dynamicImporters = links.dynamicImporters;
    }

    const fluxoPackageIds = new Set(packages.filter((pkg) => pkg.isFluxo).map((pkg) => pkg.id));
    const fluxoGroupForModule = (module: BundleReportModule): string => fluxoGroupForPath(module.path);

    for (const module of modules) {
        if (fluxoPackageIds.has(module.packageId) && module.kind !== 'css') module.fluxoGroup = fluxoGroupForModule(module);
    }
    for (const module of modules) {
        if (!fluxoPackageIds.has(module.packageId) || module.kind !== 'css') continue;
        const pathGroup = fluxoGroupForModule(module);
        if (pathGroup === baseStylesGroup) {
            module.fluxoGroup = pathGroup;
            continue;
        }
        const owner = module.importers.map((index) => modules[index]).find((importer) => importer.fluxoGroup && importer.kind === 'js');
        module.fluxoGroup = owner?.fluxoGroup ?? pathGroup;
    }

    for (const collected of collectedById.values()) {
        if (collected.renderedLength <= 0 || isCssModuleId(collected.id)) continue;
        const index = moduleIndexById.get(collected.id);
        if (index === undefined) continue;
        const group = modules[index].fluxoGroup;
        if (group) fluxoGroupsWithCode.add(group);
    }

    const findings: BundleReportFinding[] = [];

    const packageTotals = new Map<number, BundleReportSizes>();
    for (const module of modules) {
        const totals = packageTotals.get(module.packageId) ?? emptySizes();
        addSizes(totals, module.sizes);
        packageTotals.set(module.packageId, totals);
    }

    const packagesByName = new Map<string, BundleReportPackage[]>();
    for (const pkg of packages) {
        if (pkg.kind !== 'package') continue;
        const list = packagesByName.get(pkg.name) ?? [];
        list.push(pkg);
        packagesByName.set(pkg.name, list);
    }
    for (const [name, copies] of packagesByName) {
        if (copies.length < 2) continue;
        const sorted = [...copies].sort((a, b) => (packageTotals.get(b.id)?.raw ?? 0) - (packageTotals.get(a.id)?.raw ?? 0));
        const extras = sorted.slice(1);
        const extraIds = new Set(extras.map((pkg) => pkg.id));
        const describe = (pkg: BundleReportPackage) => `${pkg.version ? `v${pkg.version}` : 'unknown version'} at ${pkg.root ?? 'unknown location'}`;
        findings.push({
            id: `duplicate-package:${name}`,
            kind: 'duplicate-package',
            severity: 'warning',
            title: `${name} is bundled ${copies.length} times`,
            detail: `Your bundle contains ${copies.length} copies of ${name}: ${sorted.map(describe).join('; ')}. Make every import resolve to one copy, for example by aligning versions or deduplicating with resolve.dedupe.`,
            moduleIds: modules.filter((module) => extraIds.has(module.packageId)).map((module) => module.id),
            packageIds: sorted.map((pkg) => pkg.id),
            raw: extras.reduce((acc, pkg) => acc + (packageTotals.get(pkg.id)?.raw ?? 0), 0),
        });
    }

    const cssOnlyGroups = new Map<string, BundleReportModule[]>();
    for (const module of modules) {
        if (module.kind !== 'css' || !module.fluxoGroup || module.fluxoGroup === baseStylesGroup) continue;
        if (fluxoGroupsWithCode.has(module.fluxoGroup)) continue;
        const list = cssOnlyGroups.get(module.fluxoGroup) ?? [];
        list.push(module);
        cssOnlyGroups.set(module.fluxoGroup, list);
    }
    for (const [group, groupModules] of cssOnlyGroups) {
        findings.push({
            id: `fluxo-css-without-code:${group}`,
            kind: 'fluxo-css-without-code',
            severity: 'warning',
            title: `${group} styles are bundled without its code`,
            detail: `The CSS of the fluxo-ui ${group} is in your bundle, but none of its JavaScript is. A module imports ${group} without using it. Follow the import chain of these styles to find the import and remove it.`,
            moduleIds: groupModules.map((module) => module.id),
            packageIds: [...new Set(groupModules.map((module) => module.packageId))],
            raw: groupModules.reduce((acc, module) => acc + module.sizes.raw, 0),
        });
    }

    findings.sort((a, b) => b.raw - a.raw);

    const totals = emptySizes();
    for (const file of files) addSizes(totals, file.sizes);

    return {
        title: options.title ?? `${packages[0].name} bundle report`,
        projectName: packages[0].name,
        generatedAt: options.generatedAt,
        viteVersion: options.viteVersion,
        locale: options.locale,
        theme: options.theme,
        compression,
        fluxoImports: options.fluxoImports,
        totals,
        files,
        packages,
        modules,
        findings,
    };
};
