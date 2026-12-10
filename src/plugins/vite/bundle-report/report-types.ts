export type BundleReportSizeMode = 'raw' | 'gzip' | 'brotli';

export type BundleReportThemeMode = 'auto' | 'light' | 'dark';

export interface BundleReportSizes {
    raw: number;
    gzip: number;
    brotli: number;
}

export type BundleReportPackageKind = 'app' | 'package' | 'runtime' | 'generated';

export interface BundleReportPackage {
    id: number;
    name: string;
    version: string | null;
    root: string | null;
    kind: BundleReportPackageKind;
    isFluxo: boolean;
}

export type BundleReportFileKind = 'js' | 'css' | 'html' | 'asset';

export interface BundleReportFile {
    id: number;
    fileName: string;
    kind: BundleReportFileKind;
    isEntry: boolean;
    isDynamicEntry: boolean;
    sizes: BundleReportSizes;
}

export type BundleReportModuleKind = 'js' | 'css' | 'asset';

export interface BundleReportModule {
    id: number;
    path: string;
    packageId: number;
    fileId: number;
    kind: BundleReportModuleKind;
    sizes: BundleReportSizes;
    sourceLength: number;
    importers: number[];
    dynamicImporters: number[];
    isEntry: boolean;
    fluxoGroup: string | null;
}

export type BundleReportFindingSeverity = 'warning' | 'info';

export type BundleReportFindingKind = 'duplicate-package' | 'fluxo-css-without-code';

export interface BundleReportFinding {
    id: string;
    kind: BundleReportFindingKind;
    severity: BundleReportFindingSeverity;
    title: string;
    detail: string;
    moduleIds: number[];
    packageIds: number[];
    raw: number;
}

export interface BundleReportData {
    title: string;
    projectName: string;
    generatedAt: string;
    viteVersion: string;
    locale: string;
    theme: BundleReportThemeMode;
    compression: { gzip: boolean; brotli: boolean };
    fluxoImports: string[];
    totals: BundleReportSizes;
    files: BundleReportFile[];
    packages: BundleReportPackage[];
    modules: BundleReportModule[];
    findings: BundleReportFinding[];
}

export const bundleReportDataElementId = 'fluxo-bundle-report-data';
