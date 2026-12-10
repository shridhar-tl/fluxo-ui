import { fluxoGroupForPath } from '../../../plugins/vite/bundle-report/fluxo-groups';
import type {
    BundleReportData,
    BundleReportFile,
    BundleReportFileKind,
    BundleReportFinding,
    BundleReportModule,
    BundleReportModuleKind,
    BundleReportPackage,
    BundleReportSizes,
} from '../../../plugins/vite/bundle-report/report-types';

type PackageKey =
    | 'app'
    | 'runtime'
    | 'generated'
    | 'fluxo'
    | 'react'
    | 'reactDom'
    | 'scheduler'
    | 'dateFns'
    | 'legacyPicker'
    | 'dateFnsLegacy'
    | 'fontAwesome';

interface ModuleSpec {
    key: string;
    pkg: PackageKey;
    path: string;
    raw: number;
    kind?: BundleReportModuleKind;
    importers?: string[];
    dynamicImporters?: string[];
    isEntry?: boolean;
}

interface FileSpec {
    fileName: string;
    kind: BundleReportFileKind;
    isEntry?: boolean;
    isDynamicEntry?: boolean;
    modules: ModuleSpec[];
}

const packageSpecs: Record<PackageKey, Omit<BundleReportPackage, 'id'>> = {
    app: { name: 'acme-dashboard', version: '2.4.0', root: '.', kind: 'app', isFluxo: false },
    runtime: { name: 'Bundler runtime', version: '8.0.0', root: null, kind: 'runtime', isFluxo: false },
    fluxo: { name: 'fluxo-ui', version: '0.7.3', root: 'node_modules/fluxo-ui', kind: 'package', isFluxo: true },
    react: { name: 'react', version: '19.1.0', root: 'node_modules/react', kind: 'package', isFluxo: false },
    reactDom: { name: 'react-dom', version: '19.1.0', root: 'node_modules/react-dom', kind: 'package', isFluxo: false },
    scheduler: { name: 'scheduler', version: '0.26.0', root: 'node_modules/scheduler', kind: 'package', isFluxo: false },
    dateFns: { name: 'date-fns', version: '4.1.0', root: 'node_modules/date-fns', kind: 'package', isFluxo: false },
    legacyPicker: { name: 'legacy-date-picker', version: '1.2.0', root: 'node_modules/legacy-date-picker', kind: 'package', isFluxo: false },
    dateFnsLegacy: {
        name: 'date-fns',
        version: '2.30.0',
        root: 'node_modules/legacy-date-picker/node_modules/date-fns',
        kind: 'package',
        isFluxo: false,
    },
    fontAwesome: {
        name: '@fortawesome/fontawesome-free',
        version: '7.1.0',
        root: 'node_modules/@fortawesome/fontawesome-free',
        kind: 'package',
        isFluxo: false,
    },
    generated: { name: 'Generated files', version: null, root: null, kind: 'generated', isFluxo: false },
};

const compressionRatios: Record<BundleReportModuleKind, { gzip: number; brotli: number }> = {
    js: { gzip: 0.31, brotli: 0.27 },
    css: { gzip: 0.19, brotli: 0.16 },
    asset: { gzip: 0.98, brotli: 0.97 },
};

const fileSpecs: FileSpec[] = [
    {
        fileName: 'dist/index.html',
        kind: 'html',
        modules: [{ key: 'html', pkg: 'app', path: 'index.html', raw: 1184, kind: 'asset', isEntry: true }],
    },
    {
        fileName: 'dist/assets/index-C4f9aB2x.js',
        kind: 'js',
        isEntry: true,
        modules: [
            { key: 'rolldownRuntime', pkg: 'runtime', path: 'rolldown/runtime.js', raw: 1450 },
            { key: 'preloadPolyfill', pkg: 'runtime', path: 'vite/modulepreload-polyfill.js', raw: 613, importers: ['html'] },
            { key: 'preloadHelper', pkg: 'runtime', path: 'vite/preload-helper.js', raw: 2027, importers: ['app'] },
            { key: 'main', pkg: 'app', path: 'src/main.tsx', raw: 1840, importers: ['html'], isEntry: true },
            { key: 'app', pkg: 'app', path: 'src/App.tsx', raw: 4210, importers: ['main'] },
            { key: 'dashboard', pkg: 'app', path: 'src/pages/Dashboard.tsx', raw: 9620, importers: ['app'] },
            { key: 'settings', pkg: 'app', path: 'src/pages/Settings.tsx', raw: 5340, importers: ['app'] },
            { key: 'session', pkg: 'app', path: 'src/store/session.ts', raw: 2980, importers: ['app', 'settings'] },
            { key: 'react', pkg: 'react', path: 'cjs/react.production.js', raw: 7860, importers: ['main', 'app', 'dashboard', 'settings'] },
            { key: 'jsxRuntime', pkg: 'react', path: 'cjs/react-jsx-runtime.production.js', raw: 1120, importers: ['main', 'app', 'dashboard', 'settings'] },
            { key: 'reactDomClient', pkg: 'reactDom', path: 'cjs/react-dom-client.production.js', raw: 178950, importers: ['main'] },
            { key: 'reactDom', pkg: 'reactDom', path: 'cjs/react-dom.production.js', raw: 4120, importers: ['reactDomClient'] },
            { key: 'scheduler', pkg: 'scheduler', path: 'cjs/scheduler.production.js', raw: 4380, importers: ['reactDomClient'] },
            { key: 'button', pkg: 'fluxo', path: 'components/Button-sHSqdU6z.js', raw: 6840, importers: ['dashboard', 'settings'] },
            { key: 'textInput', pkg: 'fluxo', path: 'components/TextInput-BNaeBUuZ.js', raw: 9310, importers: ['settings'] },
            { key: 'table', pkg: 'fluxo', path: 'components/table-B2IhZksA.js', raw: 48620, importers: ['dashboard'] },
            { key: 'pagination', pkg: 'fluxo', path: 'components/pagination-BgNnyZXx.js', raw: 7420, importers: ['table'] },
            { key: 'tooltip', pkg: 'fluxo', path: 'components/tooltip/tooltip-api-BqRJqScz.js', raw: 11280, importers: ['button', 'table'] },
            { key: 'drawer', pkg: 'fluxo', path: 'components/drawer-DDDBUtnA.js', raw: 8920, importers: ['app'] },
            { key: 'scrollLock', pkg: 'fluxo', path: 'shared/utils/body-scroll-lock-BUZc7yKH.js', raw: 1980, importers: ['drawer'] },
            { key: 'commonFns', pkg: 'fluxo', path: 'shared/utils/common-fns-CwM7Szh5.js', raw: 3630, importers: ['table', 'tooltip'] },
            { key: 'classnames', pkg: 'fluxo', path: 'classnames-0VISQRAr.js', raw: 960, importers: ['button', 'table', 'textInput', 'drawer'] },
        ],
    },
    {
        fileName: 'dist/assets/Reports-Bx81nQe4.js',
        kind: 'js',
        isDynamicEntry: true,
        modules: [
            { key: 'reports', pkg: 'app', path: 'src/pages/Reports.tsx', raw: 7840, dynamicImporters: ['app'] },
            { key: 'barChart', pkg: 'fluxo', path: 'components/bar-chart-DzTw2eG3.js', raw: 24310, importers: ['reports'] },
            { key: 'donutChart', pkg: 'fluxo', path: 'components/donut-chart-DNhYoGdC.js', raw: 16740, importers: ['reports'] },
            { key: 'axisLabels', pkg: 'fluxo', path: 'components/chart-axis-labels-DStQwp1l.js', raw: 6120, importers: ['barChart'] },
            { key: 'colorTone', pkg: 'fluxo', path: 'shared/utils/color-tone-CGy10FNg.js', raw: 2410, importers: ['barChart', 'donutChart'] },
            { key: 'format', pkg: 'dateFns', path: 'format.js', raw: 6240, importers: ['reports'] },
            { key: 'parseIso', pkg: 'dateFns', path: 'parseISO.js', raw: 3110, importers: ['reports'] },
            { key: 'enUs', pkg: 'dateFns', path: 'locale/en-US.js', raw: 4870, importers: ['format'] },
            { key: 'legacyPicker', pkg: 'legacyPicker', path: 'dist/index.js', raw: 12650, importers: ['reports'] },
            { key: 'legacyFormat', pkg: 'dateFnsLegacy', path: 'esm/format/index.js', raw: 7480, importers: ['legacyPicker'] },
            { key: 'legacyEnUs', pkg: 'dateFnsLegacy', path: 'esm/locale/en-US/index.js', raw: 5210, importers: ['legacyFormat'] },
        ],
    },
    {
        fileName: 'dist/assets/index-Ke83pQz1.css',
        kind: 'css',
        modules: [
            { key: 'indexCss', pkg: 'app', path: 'src/index.css', raw: 6420, kind: 'css', importers: ['main'] },
            { key: 'faCss', pkg: 'fontAwesome', path: 'css/fontawesome.css', raw: 18920, kind: 'css', importers: ['indexCss'] },
            { key: 'faSolidCss', pkg: 'fontAwesome', path: 'css/solid.css', raw: 640, kind: 'css', importers: ['indexCss'] },
            { key: 'baseCss', pkg: 'fluxo', path: 'styles/components/eui-base.css', raw: 4310, kind: 'css', importers: ['button', 'table', 'textInput', 'drawer'] },
            { key: 'buttonCss', pkg: 'fluxo', path: 'styles/components/Button.css', raw: 3920, kind: 'css', importers: ['button'] },
            { key: 'textInputCss', pkg: 'fluxo', path: 'styles/components/TextInput.css', raw: 4680, kind: 'css', importers: ['textInput'] },
            { key: 'tableCss', pkg: 'fluxo', path: 'styles/components/table.css', raw: 9840, kind: 'css', importers: ['table'] },
            { key: 'paginationCss', pkg: 'fluxo', path: 'styles/components/pagination.css', raw: 2260, kind: 'css', importers: ['pagination'] },
            { key: 'tooltipCss', pkg: 'fluxo', path: 'styles/components/tooltip.css', raw: 1870, kind: 'css', importers: ['tooltip'] },
            { key: 'drawerCss', pkg: 'fluxo', path: 'styles/components/drawer.css', raw: 3150, kind: 'css', importers: ['drawer'] },
            { key: 'calendarCss', pkg: 'fluxo', path: 'styles/components/calendar.css', raw: 12480, kind: 'css', importers: ['settings'] },
        ],
    },
    {
        fileName: 'dist/assets/Reports-Cq39mWe2.css',
        kind: 'css',
        modules: [
            { key: 'barChartCss', pkg: 'fluxo', path: 'styles/components/bar-chart.css', raw: 2840, kind: 'css', importers: ['barChart'] },
            { key: 'donutChartCss', pkg: 'fluxo', path: 'styles/components/donut-chart.css', raw: 2160, kind: 'css', importers: ['donutChart'] },
            { key: 'axisLabelsCss', pkg: 'fluxo', path: 'styles/components/chart-axis-labels.css', raw: 1340, kind: 'css', importers: ['axisLabels'] },
        ],
    },
    {
        fileName: 'dist/assets/fa-solid-900-IAB4Droh.woff2',
        kind: 'asset',
        modules: [{ key: 'faSolidFont', pkg: 'fontAwesome', path: 'webfonts/fa-solid-900.woff2', raw: 119488, kind: 'asset' }],
    },
    {
        fileName: 'dist/assets/fonts/inter-latin-Wq82nBc4.woff2',
        kind: 'asset',
        modules: [{ key: 'interFont', pkg: 'generated', path: 'dist/assets/fonts/inter-latin-Wq82nBc4.woff2', raw: 48216, kind: 'asset' }],
    },
    {
        fileName: 'dist/assets/webfonts-Bm7yNrGT.css',
        kind: 'css',
        modules: [{ key: 'webfontsCss', pkg: 'generated', path: 'dist/assets/webfonts-Bm7yNrGT.css', raw: 2310, kind: 'css' }],
    },
];

const sizesFor = (raw: number, kind: BundleReportModuleKind): BundleReportSizes => ({
    raw,
    gzip: Math.round(raw * compressionRatios[kind].gzip),
    brotli: Math.round(raw * compressionRatios[kind].brotli),
});

const sumSizes = (items: BundleReportSizes[]): BundleReportSizes =>
    items.reduce((acc, item) => ({ raw: acc.raw + item.raw, gzip: acc.gzip + item.gzip, brotli: acc.brotli + item.brotli }), { raw: 0, gzip: 0, brotli: 0 });

const buildSampleReport = (): BundleReportData => {
    const packageKeys = Object.keys(packageSpecs) as PackageKey[];
    const packages: BundleReportPackage[] = packageKeys.map((key, id) => ({ id, ...packageSpecs[key] }));
    const packageIds = new Map(packageKeys.map((key, id) => [key, id]));

    const allSpecs = fileSpecs.flatMap((file, fileId) => file.modules.map((module) => ({ module, fileId })));
    const moduleIds = new Map(allSpecs.map(({ module }, id) => [module.key, id]));
    const idsOf = (keys: string[] | undefined): number[] => (keys ?? []).map((key) => moduleIds.get(key) ?? -1).filter((id) => id >= 0);

    const modules: BundleReportModule[] = allSpecs.map(({ module, fileId }, id) => {
        const kind = module.kind ?? 'js';
        const isFluxo = module.pkg === 'fluxo';
        return {
            id,
            path: module.path,
            packageId: packageIds.get(module.pkg) ?? 0,
            fileId,
            kind,
            sizes: sizesFor(module.raw, kind),
            sourceLength: module.raw,
            importers: idsOf(module.importers),
            dynamicImporters: idsOf(module.dynamicImporters),
            isEntry: module.isEntry ?? false,
            fluxoGroup: isFluxo ? fluxoGroupForPath(module.path) : null,
        };
    });

    const files: BundleReportFile[] = fileSpecs.map((file, id) => ({
        id,
        fileName: file.fileName,
        kind: file.kind,
        isEntry: file.isEntry ?? false,
        isDynamicEntry: file.isDynamicEntry ?? false,
        sizes: sumSizes(modules.filter((module) => module.fileId === id).map((module) => module.sizes)),
    }));

    const legacyDateFnsId = packageIds.get('dateFnsLegacy') ?? 0;
    const dateFnsId = packageIds.get('dateFns') ?? 0;
    const legacyModules = modules.filter((module) => module.packageId === legacyDateFnsId);
    const calendarModules = modules.filter((module) => module.fluxoGroup === 'Calendar');
    const codeGroups = new Set(modules.filter((module) => module.kind === 'js' && module.fluxoGroup).map((module) => module.fluxoGroup));

    const findings: BundleReportFinding[] = [
        {
            id: 'duplicate-package:date-fns',
            kind: 'duplicate-package',
            severity: 'warning',
            title: 'date-fns is bundled 2 times',
            detail: 'Your bundle contains 2 copies of date-fns: v4.1.0 at node_modules/date-fns; v2.30.0 at node_modules/legacy-date-picker/node_modules/date-fns. Make every import resolve to one copy, for example by aligning versions or deduplicating with resolve.dedupe.',
            moduleIds: legacyModules.map((module) => module.id),
            packageIds: [dateFnsId, legacyDateFnsId],
            raw: legacyModules.reduce((acc, module) => acc + module.sizes.raw, 0),
        },
    ];

    if (calendarModules.length > 0 && !codeGroups.has('Calendar')) {
        findings.push({
            id: 'fluxo-css-without-code:Calendar',
            kind: 'fluxo-css-without-code',
            severity: 'warning',
            title: 'Calendar styles are bundled without its code',
            detail: 'The CSS of the fluxo-ui Calendar is in your bundle, but none of its JavaScript is. A module imports Calendar without using it. Follow the import chain of these styles to find the import and remove it.',
            moduleIds: calendarModules.map((module) => module.id),
            packageIds: [packageIds.get('fluxo') ?? 0],
            raw: calendarModules.reduce((acc, module) => acc + module.sizes.raw, 0),
        });
    }

    findings.sort((a, b) => b.raw - a.raw);

    return {
        title: 'acme-dashboard bundle report',
        projectName: 'acme-dashboard',
        generatedAt: '2026-11-18T09:30:00.000Z',
        viteVersion: '8.0.0',
        locale: 'en-US',
        theme: 'auto',
        compression: { gzip: true, brotli: true },
        fluxoImports: ['Button', 'TextInput', 'Table', 'Drawer', 'BarChart', 'DonutChart', 'Calendar'],
        totals: sumSizes(files.map((file) => file.sizes)),
        files,
        packages,
        modules,
        findings,
    };
};

export const sampleReport: BundleReportData = buildSampleReport();
