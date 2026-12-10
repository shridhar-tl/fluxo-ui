import fs from 'fs';
import path from 'path';

import { loadEnv, type Plugin } from 'vite';

interface FluxoUiSourcePluginOptions {
    sourcePath?: string;
    useSource?: boolean;
}

const peerDepsWithSubpaths: string[] = ['react', 'react-dom', 'react/jsx-runtime'];

function resolveSourceDir(input: string): string | null {
    const resolved = path.resolve(input);
    if (!fs.existsSync(resolved)) return null;

    const stat = fs.statSync(resolved);
    if (!stat.isDirectory()) return null;

    if (fs.existsSync(path.join(resolved, 'components/index.ts'))) {
        return resolved;
    }

    const nestedSrc = path.join(resolved, 'src');
    if (fs.existsSync(path.join(nestedSrc, 'components/index.ts'))) {
        return nestedSrc;
    }

    return null;
}

function fluxoUiSource(options: FluxoUiSourcePluginOptions = {}): Plugin {
    return {
        name: 'fluxo-ui-source',
        config(_userConfig, env) {
            const projectRoot = process.cwd();
            const fileEnv = loadEnv(env.mode, projectRoot, ['FLUXO_']);

            const envUseSource = fileEnv['FLUXO_USE_SOURCE'] ?? process.env['FLUXO_USE_SOURCE'];
            const useSource = envUseSource !== undefined && envUseSource !== '' ? envUseSource !== 'false' : options.useSource !== false;
            if (!useSource) return;

            const rawSourcePath =
                fileEnv['FLUXO_SOURCE_PATH'] || process.env['FLUXO_SOURCE_PATH'] || options.sourcePath || '../fluxo-ui';

            const resolvedSourcePath = resolveSourceDir(rawSourcePath);

            if (!resolvedSourcePath) {
                console.warn(
                    `[fluxo-ui-source] Could not locate fluxo-ui source at "${path.resolve(rawSourcePath)}". ` +
                        'Provide a folder containing components/index.ts (or a project root containing src/).',
                );
                return;
            }

            const aliases: Record<string, string> = {};

            aliases['fluxo-ui/icons'] = path.resolve(resolvedSourcePath, 'assets/icons.ts');
            aliases['fluxo-ui/hooks'] = path.resolve(resolvedSourcePath, 'hooks/index.ts');
            aliases['fluxo-ui/store/middlewares'] = path.resolve(resolvedSourcePath, 'store/middlewares/index.ts');
            aliases['fluxo-ui/store'] = path.resolve(resolvedSourcePath, 'store/index.ts');
            aliases['fluxo-ui/utils'] = path.resolve(resolvedSourcePath, 'utils/lib.ts');
            aliases['fluxo-ui/draw'] = path.resolve(resolvedSourcePath, 'components/canvas-draw/index.ts');
            aliases['fluxo-ui/services'] = path.resolve(resolvedSourcePath, 'services/index.ts');
            aliases['fluxo-ui/report-builder'] = path.resolve(resolvedSourcePath, 'components/report-builder/index.ts');
            aliases['fluxo-ui/report-viewer'] = path.resolve(resolvedSourcePath, 'components/report-builder/report-viewer-index.ts');
            aliases['fluxo-ui/chat'] = path.resolve(resolvedSourcePath, 'components/chat/index.ts');
            aliases['fluxo-ui/charts'] = path.resolve(resolvedSourcePath, 'charts/index.ts');
            aliases['fluxo-ui/editors'] = path.resolve(resolvedSourcePath, 'editors/index.ts');
            aliases['fluxo-ui/pdf/html'] = path.resolve(resolvedSourcePath, 'pdf/html/index.ts');
            aliases['fluxo-ui/pdf'] = path.resolve(resolvedSourcePath, 'pdf/index.ts');
            aliases['fluxo-ui/styles'] = path.resolve(resolvedSourcePath, '../dist/styles/components.css');
            aliases['fluxo-ui/themes/base'] = path.resolve(resolvedSourcePath, 'styles/base-theme.css');
            for (const theme of ['amber', 'blue', 'emerald', 'fuchsia', 'green', 'indigo', 'lara', 'orange', 'purple', 'rose', 'slate', 'teal']) {
                aliases[`fluxo-ui/themes/${theme}`] = path.resolve(resolvedSourcePath, `styles/theme-${theme}.css`);
            }
            aliases['fluxo-ui'] = path.resolve(resolvedSourcePath, 'components/index.ts');

            const localNodeModules = path.resolve(projectRoot, 'node_modules');

            for (const dep of peerDepsWithSubpaths) {
                const depDir = path.resolve(localNodeModules, dep);
                if (fs.existsSync(depDir)) {
                    aliases[dep] = depDir;
                }
            }

            return {
                resolve: {
                    alias: aliases,
                },
            };
        },
    };
}

export { fluxoUiSource };
export type { FluxoUiSourcePluginOptions };
export { bundleReport } from './bundle-report/bundle-report-plugin';
export type { BundleReportOptions } from './bundle-report/bundle-report-plugin';
export type { BundleReportThemeMode } from './bundle-report/report-types';
