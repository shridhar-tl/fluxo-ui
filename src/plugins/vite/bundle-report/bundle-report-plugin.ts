import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadEnv, version as viteVersion, type Logger, type Plugin } from 'vite';

import { analyzeBundle, type CollectedAsset, type CollectedChunk, type CollectedOutput, type ModuleGraphNode } from './analyze';
import { renderReportHtml, type ReportAppAssets } from './report-html';
import type { BundleReportData, BundleReportThemeMode } from './report-types';

interface BundleReportOptions {
    enabled?: boolean;
    outputPath?: string;
    title?: string;
    open?: boolean;
    gzip?: boolean;
    brotli?: boolean;
    theme?: BundleReportThemeMode;
    locale?: string;
    failOnWarnings?: boolean;
}

const transformIdFilter = /\.(?:css|scss|sass|less|styl|stylus|pcss|postcss|sss|[cm]?[jt]sx?)(?:$|\?)/;
const cssIdPattern = /\.(?:css|scss|sass|less|styl|stylus|pcss|postcss|sss)(?:$|\?)/;
const nonStylesheetQuery = /[?&](?:inline|url|raw)\b/;
const fluxoImportPattern = /import\s*(?:type\s+)?\{([^}]*)\}\s*from\s*['"]fluxo-ui(?:\/[^'"]*)?['"]/g;

const collectFluxoImports = (code: string, target: Set<string>): void => {
    for (const match of code.matchAll(fluxoImportPattern)) {
        for (const specifier of match[1].split(',')) {
            const trimmed = specifier.trim();
            if (trimmed === '' || trimmed.startsWith('type ')) continue;
            const name = trimmed.split(/\s+as\s+/)[0].trim();
            if (/^[A-Za-z_$][\w$]*$/.test(name)) target.add(name);
        }
    }
};
const reportAssetFolder = 'bundle-report';
const enableEnvKey = 'FLUXO_BUNDLE_REPORT';
const disabledEnvValues = new Set(['false', '0', 'off', 'no']);

const resolveEnabled = (option: boolean, mode: string, envDir: string): boolean => {
    const fileEnv = loadEnv(mode, envDir, ['FLUXO_']);
    const raw = fileEnv[enableEnvKey] ?? process.env[enableEnvKey];
    if (raw === undefined || raw.trim() === '') return option;
    return !disabledEnvValues.has(raw.trim().toLowerCase());
};
const reportScriptName = 'report-app.js';
const reportStyleName = 'report-app.css';

const formatKilobytes = (bytes: number, locale: string): string =>
    `${(bytes / 1000).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kB`;

const pluginModuleDir = (): string => (typeof __dirname === 'string' ? __dirname : path.dirname(fileURLToPath(import.meta.url)));

const reportAssetDir = (): string => path.join(pluginModuleDir(), reportAssetFolder);

const readReportAssets = async (): Promise<ReportAppAssets> => {
    const dir = reportAssetDir();
    const scriptPath = path.join(dir, reportScriptName);
    const stylePath = path.join(dir, reportStyleName);
    if (!fs.existsSync(scriptPath) || !fs.existsSync(stylePath)) {
        throw new Error(`[fluxo-ui-bundle-report] The report viewer files are missing from ${dir}. Reinstall fluxo-ui.`);
    }
    const [script, style] = await Promise.all([fs.promises.readFile(scriptPath, 'utf-8'), fs.promises.readFile(stylePath, 'utf-8')]);
    return { script, style };
};

const openInBrowser = (filePath: string, logger: Logger): void => {
    const isWindows = process.platform === 'win32';
    const command = isWindows ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    const args = isWindows ? ['/c', 'start', '""', `"${filePath}"`] : [filePath];
    const child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: isWindows });
    child.on('error', () => logger.warn(`[fluxo-ui-bundle-report] Could not open a browser. Open ${filePath} manually.`));
    child.unref();
};

const logSummary = (data: BundleReportData, target: string, root: string, logger: Logger): void => {
    const fluxoIds = new Set(data.packages.filter((pkg) => pkg.isFluxo).map((pkg) => pkg.id));
    const fluxoBytes = data.modules.filter((module) => fluxoIds.has(module.packageId)).reduce((acc, module) => acc + module.sizes.raw, 0);
    const share = data.totals.raw > 0 ? (fluxoBytes / data.totals.raw) * 100 : 0;
    const lines = [
        '',
        `[fluxo-ui-bundle-report] ${path.relative(root, target) || target}`,
        `  total ${formatKilobytes(data.totals.raw, data.locale)}${data.compression.gzip ? ` (gzip ${formatKilobytes(data.totals.gzip, data.locale)})` : ''}`,
        `  fluxo-ui ${formatKilobytes(fluxoBytes, data.locale)} (${share.toFixed(1)}% of the bundle)`,
    ];
    logger.info(lines.join('\n'));
    for (const finding of data.findings) {
        if (finding.severity === 'warning') logger.warn(`  ! ${finding.title}`);
    }
};

function bundleReport(options: BundleReportOptions = {}): Plugin {
    const {
        enabled = true,
        outputPath = 'bundle-report.html',
        title,
        open = false,
        gzip = true,
        brotli = true,
        theme = 'auto',
        locale = 'en-US',
        failOnWarnings = false,
    } = options;

    const cssSources = new Map<string, string>();
    const graph = new Map<string, ModuleGraphNode>();
    const fluxoImports = new Set<string>();
    let outputs: CollectedOutput[] = [];
    let root = process.cwd();
    let logger: Logger | null = null;
    let active = enabled;

    return {
        name: 'fluxo-ui-bundle-report',
        apply: 'build',
        config(userConfig, env) {
            const configRoot = path.resolve(userConfig.root ?? process.cwd());
            const envDir = typeof userConfig.envDir === 'string' ? path.resolve(configRoot, userConfig.envDir) : configRoot;
            active = resolveEnabled(enabled, env.mode, envDir);
        },
        applyToEnvironment(environment) {
            return active && environment.config.consumer === 'client';
        },
        configResolved(config) {
            root = config.root;
            logger = config.logger;
        },
        buildStart() {
            cssSources.clear();
            graph.clear();
            fluxoImports.clear();
            outputs = [];
        },
        transform: {
            filter: { id: transformIdFilter },
            handler(code, id) {
                if (!active) return null;
                if (cssIdPattern.test(id)) {
                    if (!nonStylesheetQuery.test(id)) cssSources.set(id, code);
                } else if (!id.includes('/node_modules/') && code.includes('fluxo-ui')) {
                    collectFluxoImports(code, fluxoImports);
                }
                return null;
            },
        },
        writeBundle(outputOptions, bundle) {
            if (!active) return;
            const dir = outputOptions.dir ?? (outputOptions.file ? path.dirname(outputOptions.file) : path.join(root, 'dist'));
            const chunks: CollectedChunk[] = [];
            const assets: CollectedAsset[] = [];
            for (const item of Object.values(bundle)) {
                if (item.fileName.endsWith('.map')) continue;
                if (item.type === 'chunk') {
                    chunks.push({
                        fileName: item.fileName,
                        code: item.code,
                        isEntry: item.isEntry,
                        isDynamicEntry: item.isDynamicEntry,
                        facadeModuleId: item.facadeModuleId,
                        importedCss: [...(item.viteMetadata?.importedCss ?? [])],
                        modules: Object.entries(item.modules).map(([id, rendered]) => ({
                            id,
                            renderedLength: rendered.renderedLength,
                            code: rendered.code,
                        })),
                    });
                } else {
                    assets.push({ fileName: item.fileName, source: item.source, originalFileNames: [...item.originalFileNames] });
                }
            }
            outputs.push({ dir: path.resolve(root, dir), chunks, assets });
            for (const id of this.getModuleIds()) {
                if (graph.has(id)) continue;
                const info = this.getModuleInfo(id);
                if (info) graph.set(id, { importers: [...info.importers], dynamicImporters: [...info.dynamicImporters], isEntry: info.isEntry });
            }
        },
        async closeBundle() {
            if (outputs.length === 0) return;
            const collected = outputs;
            outputs = [];
            const data = analyzeBundle(collected, cssSources, graph, {
                root,
                title: title ?? null,
                locale,
                theme,
                viteVersion,
                generatedAt: new Date().toISOString(),
                compression: { gzip, brotli },
                fluxoImports: [...fluxoImports].sort(),
            });
            cssSources.clear();
            graph.clear();
            fluxoImports.clear();
            const assets = await readReportAssets();
            const target = path.resolve(root, outputPath);
            await fs.promises.mkdir(path.dirname(target), { recursive: true });
            await fs.promises.writeFile(target, renderReportHtml(data, assets), 'utf-8');
            if (logger) logSummary(data, target, root, logger);
            if (open && logger) openInBrowser(target, logger);
            const warnings = data.findings.filter((finding) => finding.severity === 'warning');
            if (failOnWarnings && warnings.length > 0) {
                this.error(`[fluxo-ui-bundle-report] ${warnings.length} bundle warning(s): ${warnings.map((finding) => finding.title).join('; ')}`);
            }
        },
    };
}

export { bundleReport };
export type { BundleReportOptions };
