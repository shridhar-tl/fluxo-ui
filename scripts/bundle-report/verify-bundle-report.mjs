import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import reactPlugin from '@vitejs/plugin-react';
import { build as viteBuild } from 'vite';

/*
 * Bundle report suite (`bundleReport` from `fluxo-ui/vite-plugin`).
 *
 * Guarantee under test: a consumer build with the plugin writes one
 * self-contained HTML report whose data accounts for every byte of the output,
 * attributes fluxo-ui code and CSS to the component that owns it, traces the
 * import chain of each file back to the consumer's entry, and flags the two
 * problems the report exists to surface: a package bundled twice, and fluxo-ui
 * styles that ship without the component code that uses them.
 *
 * Runs against the built dist (dist/vite-plugin.js and dist/vite-plugin.cjs),
 * which is what consumers load. Every scenario is a real `vite build` of a
 * throwaway consumer project under .css-test/bundle-report.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '..', '..');
const DIST = path.join(REPO, 'dist');
const WORK = path.join(REPO, '.css-test', 'bundle-report');
const DATA_RE = /<script type="application\/json" id="fluxo-bundle-report-data">([\s\S]*?)<\/script>/;

const c = {
    green: (s) => `\x1b[32m${s}\x1b[0m`,
    red: (s) => `\x1b[31m${s}\x1b[0m`,
    gray: (s) => `\x1b[90m${s}\x1b[0m`,
    bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

const writeFile = (file, content) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
};

const writeJson = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + '\n');

function createConsumer(name, files, linkFluxo) {
    const dir = path.join(WORK, name);
    fs.rmSync(dir, { recursive: true, force: true });
    writeJson(path.join(dir, 'package.json'), { name: `bundle-report-${name}`, version: '1.0.0', private: true, type: 'module' });
    writeFile(path.join(dir, 'index.html'), '<!DOCTYPE html><html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>\n');
    for (const [rel, content] of Object.entries(files)) {
        if (typeof content === 'string') writeFile(path.join(dir, rel), content);
        else writeJson(path.join(dir, rel), content);
    }
    if (linkFluxo) {
        const nm = path.join(dir, 'node_modules');
        fs.mkdirSync(nm, { recursive: true });
        fs.symlinkSync(DIST, path.join(nm, 'fluxo-ui'), process.platform === 'win32' ? 'junction' : 'dir');
    }
    return dir;
}

async function buildConsumer(dir, plugin) {
    await viteBuild({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins: [reactPlugin(), plugin],
        build: { outDir: path.join(dir, 'dist'), emptyOutDir: true, chunkSizeWarningLimit: 1e7 },
    });
}

function readReport(file) {
    const html = fs.readFileSync(file, 'utf-8');
    const match = DATA_RE.exec(html);
    const data = match ? JSON.parse(match[1]) : null;
    return { html, data };
}

function outputBytesOnDisk(dir) {
    let total = 0;
    const walk = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, entry.name);
            if (entry.isDirectory()) walk(p);
            else if (!entry.name.endsWith('.map')) total += fs.statSync(p).size;
        }
    };
    walk(dir);
    return total;
}

function chainFor(data, moduleId) {
    const next = new Map();
    const queue = [moduleId];
    const seen = new Set(queue);
    while (queue.length) {
        const current = queue.shift();
        const module = data.modules[current];
        if (module.isEntry) {
            const chain = [];
            let cursor = current;
            while (cursor !== undefined) {
                chain.push(cursor);
                cursor = next.get(cursor);
            }
            return chain;
        }
        for (const importer of [...module.importers, ...module.dynamicImporters]) {
            if (seen.has(importer)) continue;
            seen.add(importer);
            next.set(importer, current);
            queue.push(importer);
        }
    }
    return null;
}

const fluxoModules = (data) => {
    const ids = new Set(data.packages.filter((pkg) => pkg.isFluxo).map((pkg) => pkg.id));
    return data.modules.filter((module) => ids.has(module.packageId));
};

async function scenarioRealFluxo(bundleReport, label) {
    const dir = createConsumer(
        `real-${label}`,
        {
            'src/main.jsx': [
                "import { createRoot } from 'react-dom/client';",
                "import { Button } from 'fluxo-ui';",
                "import { BarChart } from 'fluxo-ui/charts';",
                "createRoot(document.getElementById('root')).render(<><Button label=\"Go\" /><BarChart data={[]} series={[]} /></>);",
                "import('./lazy.js').then((m) => m.run());",
                '',
            ].join('\n'),
            'src/lazy.js': "export const run = () => document.body.setAttribute('data-lazy', 'yes');\n",
        },
        true,
    );
    const reportFile = path.join(dir, 'reports', 'bundle.html');
    await buildConsumer(dir, bundleReport({ outputPath: 'reports/bundle.html', title: 'Consumer bundle' }));

    check(`[${label}] report file is written at the configured path`, fs.existsSync(reportFile));
    if (!fs.existsSync(reportFile)) return;
    const { html, data } = readReport(reportFile);
    check(`[${label}] report embeds the viewer script, styles and data`, data && /<style>[\s\S]{1000,}<\/style>/.test(html) && /<script>[\s\S]{10000,}<\/script>/.test(html));
    if (!data) return;
    check(`[${label}] report uses the configured title`, data.title === 'Consumer bundle' && html.includes('<title>Consumer bundle</title>'));

    const disk = outputBytesOnDisk(path.join(dir, 'dist'));
    check(`[${label}] totals match the bytes written to disk`, data.totals.raw === disk, `report ${data.totals.raw}, disk ${disk}`);
    const moduleSum = data.modules.reduce((acc, module) => acc + module.sizes.raw, 0);
    check(`[${label}] every output byte is attributed to a module`, moduleSum === data.totals.raw, `modules ${moduleSum}, total ${data.totals.raw}`);
    const gzipSum = data.modules.reduce((acc, module) => acc + module.sizes.gzip, 0);
    check(`[${label}] gzip sizes are measured and attributed`, data.totals.gzip > 0 && data.totals.gzip < data.totals.raw && gzipSum === data.totals.gzip);
    check(`[${label}] brotli sizes are measured`, data.totals.brotli > 0 && data.totals.brotli < data.totals.raw);

    const fluxo = data.packages.filter((pkg) => pkg.isFluxo);
    check(`[${label}] fluxo-ui is detected as one package`, fluxo.length === 1, `${fluxo.length} fluxo-ui packages`);
    check(`[${label}] react is detected as a package`, data.packages.some((pkg) => pkg.name === 'react' && pkg.kind === 'package'));
    check(`[${label}] consumer source is reported as the app`, data.modules.some((module) => data.packages[module.packageId].kind === 'app' && module.path === 'src/main.jsx'));

    const groups = new Set(fluxoModules(data).filter((module) => module.sizes.raw > 0).map((module) => module.fluxoGroup));
    check(`[${label}] fluxo-ui code is grouped by component`, groups.has('Button') && groups.has('BarChart'), [...groups].join(', '));
    const buttonCss = fluxoModules(data).find((module) => module.kind === 'css' && module.fluxoGroup === 'Button' && module.sizes.raw > 0);
    check(`[${label}] fluxo-ui CSS is attributed to its component`, buttonCss);
    check(`[${label}] unused fluxo-ui components are absent`, !groups.has('Calendar') && !groups.has('KanbanBoard') && !groups.has('PivotTable'));

    const buttonJs = fluxoModules(data).find((module) => module.kind === 'js' && module.fluxoGroup === 'Button' && module.sizes.raw > 0);
    const chain = buttonJs ? chainFor(data, buttonJs.id) : null;
    const chainStart = chain ? data.modules[chain[0]] : null;
    check(
        `[${label}] import chain of a fluxo-ui file leads back to the consumer entry`,
        chainStart && data.packages[chainStart.packageId].kind === 'app' && chain.some((id) => data.modules[id].path === 'src/main.jsx'),
        chain ? chain.map((id) => data.modules[id].path).join(' <- ') : 'no chain',
    );

    check(
        `[${label}] names imported from fluxo-ui by consumer code are recorded`,
        data.fluxoImports.includes('Button') && data.fluxoImports.includes('BarChart'),
        data.fluxoImports.join(', '),
    );

    const lazyFile = data.files.find((file) => file.isDynamicEntry);
    check(`[${label}] lazy-loaded chunks are marked`, lazyFile && data.modules.some((module) => module.fileId === lazyFile.id && module.path === 'src/lazy.js'));
    check(`[${label}] a clean bundle reports no warnings`, data.findings.filter((finding) => finding.severity === 'warning').length === 0, data.findings.map((finding) => finding.title).join('; '));
}

function snapshotOutput(dir) {
    const files = new Map();
    const walk = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, entry.name);
            if (entry.isDirectory()) walk(p);
            else files.set(path.relative(dir, p).split(path.sep).join('/'), fs.readFileSync(p));
        }
    };
    walk(dir);
    return files;
}

async function scenarioOutputUnchanged(bundleReport) {
    const files = {
        'src/main.jsx': [
            "import { createRoot } from 'react-dom/client';",
            "import { Button, TabView, TabPage } from 'fluxo-ui';",
            "import { DonutChart } from 'fluxo-ui/charts';",
            'createRoot(document.getElementById(\'root\')).render(<TabView><TabPage header="A"><Button label="Go" /><DonutChart data={[]} /></TabPage></TabView>);',
            "import('./lazy.js').then((m) => m.run());",
            '',
        ].join('\n'),
        'src/lazy.js': "export const run = () => document.body.setAttribute('data-lazy', 'yes');\n",
    };
    const dir = createConsumer('unchanged', files, true);
    await viteBuild({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins: [reactPlugin()],
        build: { outDir: path.join(dir, 'dist'), emptyOutDir: true, chunkSizeWarningLimit: 1e7 },
    });
    const plain = snapshotOutput(path.join(dir, 'dist'));
    await buildConsumer(dir, bundleReport({ outputPath: 'bundle-report.html' }));
    const withReport = snapshotOutput(path.join(dir, 'dist'));

    const differing = [...new Set([...plain.keys(), ...withReport.keys()])].filter((name) => {
        const a = plain.get(name);
        const b = withReport.get(name);
        return !a || !b || !a.equals(b);
    });
    const plainBytes = [...plain.values()].reduce((acc, buffer) => acc + buffer.length, 0);
    const reportBytes = [...withReport.values()].reduce((acc, buffer) => acc + buffer.length, 0);
    check(
        '[no-extra-bytes] the build output is byte-identical with and without bundleReport',
        differing.length === 0 && plain.size > 0,
        differing.length ? `differs: ${differing.join(', ')}` : `${plain.size} files, ${plainBytes} bytes`,
    );
    check('[no-extra-bytes] the report is written outside the build output', fs.existsSync(path.join(dir, 'bundle-report.html')) && reportBytes === plainBytes);
    const reportCode = [...withReport.entries()].filter(([name]) => name.endsWith('.js')).map(([, buffer]) => buffer.toString('utf-8')).join('\n');
    check(
        '[no-extra-bytes] no plugin or report viewer code reaches the app bundle',
        !/fluxo-bundle-report|FluxoBundleReport|fluxo-ui-bundle-report|eui-bundle-report/.test(reportCode),
    );
}

async function scenarioDuplicatePackage(bundleReport) {
    const lib = (version) => ({
        'package.json': { name: 'dup-lib', version, type: 'module', main: 'index.js', sideEffects: false },
        'index.js': `export const label = () => 'dup-lib ${version} '.repeat(40);\n`,
    });
    const files = {
        'src/main.jsx': "import { label } from 'dup-lib';\nimport { other } from 'other-lib';\ndocument.title = label() + other();\n",
        'node_modules/other-lib/package.json': { name: 'other-lib', version: '1.0.0', type: 'module', main: 'index.js', sideEffects: false },
        'node_modules/other-lib/index.js': "import { label } from 'dup-lib';\nexport const other = () => label();\n",
    };
    for (const [rel, content] of Object.entries(lib('1.0.0'))) files[`node_modules/dup-lib/${rel}`] = content;
    for (const [rel, content] of Object.entries(lib('2.0.0'))) files[`node_modules/other-lib/node_modules/dup-lib/${rel}`] = content;
    const dir = createConsumer('duplicate', files, false);
    await buildConsumer(dir, bundleReport({ outputPath: 'bundle-report.html', brotli: false }));
    const { data } = readReport(path.join(dir, 'bundle-report.html'));
    const finding = data?.findings.find((item) => item.kind === 'duplicate-package');
    check('[duplicate] a package bundled twice is reported', finding && finding.title.includes('dup-lib') && finding.severity === 'warning', finding?.title ?? 'no finding');
    check('[duplicate] both copies are listed with their versions', data && data.packages.filter((pkg) => pkg.name === 'dup-lib').map((pkg) => pkg.version).sort().join(',') === '1.0.0,2.0.0');
    check('[duplicate] brotli: false skips brotli measurement', data && data.totals.brotli === 0 && data.compression.brotli === false);
}

async function scenarioCssWithoutCode(bundleReport) {
    const dir = createConsumer(
        'css-without-code',
        {
            'src/main.jsx': "import { Used } from 'fluxo-ui';\ndocument.title = Used();\n",
            'node_modules/fluxo-ui/package.json': { name: 'fluxo-ui', version: '0.0.0-test', type: 'module', main: 'index.js' },
            'node_modules/fluxo-ui/index.js': "export { Used } from './components/Used-AbCdEf12.js';\nexport { Unused } from './components/Unused-ZyXwVu98.js';\n",
            'node_modules/fluxo-ui/components/Used-AbCdEf12.js': "import '../styles/components/Used.css';\nexport const Used = () => 'used component';\n",
            'node_modules/fluxo-ui/components/Unused-ZyXwVu98.js': "import '../styles/components/Unused.css';\nexport const Unused = () => 'unused component';\n",
            'node_modules/fluxo-ui/styles/components/Used.css': '.eui-used { color: red; padding: 4px; }\n',
            'node_modules/fluxo-ui/styles/components/Unused.css': '.eui-unused { color: blue; margin: 8px; border: 1px solid; }\n',
        },
        false,
    );
    await buildConsumer(dir, bundleReport({ outputPath: 'bundle-report.html' }));
    const { data } = readReport(path.join(dir, 'bundle-report.html'));
    const finding = data?.findings.find((item) => item.kind === 'fluxo-css-without-code');
    check('[css-without-code] fluxo-ui styles bundled without their code are reported', finding && finding.title.startsWith('Unused '), finding?.title ?? 'no finding');
    check(
        '[css-without-code] a component whose code is used is not reported',
        data && !data.findings.some((item) => item.title.startsWith('Used ')),
        data?.findings.map((item) => item.title).join('; '),
    );
}

async function scenarioAssetOrigins(bundleReport) {
    const dir = createConsumer(
        'asset-origins',
        {
            'src/main.jsx': "import 'icon-font/icons.css';\nimport './app.css';\ndocument.title = 'assets';\n",
            'src/app.css': ".app { background: url('./photo.bin'); }\n",
            'node_modules/icon-font/package.json': { name: 'icon-font', version: '3.1.0' },
            'node_modules/icon-font/icons.css': "@font-face { font-family: icons; src: url('./icons.woff2') format('woff2'); }\n",
        },
        false,
    );
    const binary = (seed) => Buffer.from(Array.from({ length: 8000 }, (_, index) => (index * seed + 17) % 251));
    fs.writeFileSync(path.join(dir, 'node_modules/icon-font/icons.woff2'), binary(7));
    fs.writeFileSync(path.join(dir, 'src/photo.bin'), binary(13));
    const emitter = {
        name: 'emit-without-source',
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'assets/generated.txt', source: 'generated by a plugin\n'.repeat(20) });
            this.emitFile({ type: 'asset', name: 'fonts/downloaded.woff2', originalFileName: 'fonts/downloaded.woff2', source: 'downloaded font\n'.repeat(20) });
        },
    };
    await viteBuild({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        assetsInclude: ['**/*.bin'],
        plugins: [emitter, bundleReport({ outputPath: 'bundle-report.html' })],
        build: { outDir: path.join(dir, 'dist'), emptyOutDir: true, chunkSizeWarningLimit: 1e7 },
    });
    const { data } = readReport(path.join(dir, 'bundle-report.html'));
    const ownerOf = (suffix) => {
        const module = data?.modules.find((item) => data.files[item.fileId].fileName.endsWith(suffix));
        return module ? data.packages[module.packageId] : null;
    };
    const font = data?.files.find((file) => file.fileName.endsWith('.woff2'));
    const photo = data?.files.find((file) => file.fileName.endsWith('.bin'));
    check('[asset-origins] a font referenced by a package stylesheet belongs to that package', font && ownerOf(font.fileName)?.name === 'icon-font', ownerOf(font?.fileName ?? '')?.name ?? 'no font');
    check('[asset-origins] an asset referenced by app styles belongs to the app', photo && ownerOf(photo.fileName)?.kind === 'app', ownerOf(photo?.fileName ?? '')?.name ?? 'no asset');
    check('[asset-origins] a plugin-emitted file with no source is reported as generated', ownerOf('generated.txt')?.kind === 'generated', ownerOf('generated.txt')?.name ?? 'no file');
    const downloaded = data?.files.find((file) => file.fileName.includes('downloaded'));
    check(
        '[asset-origins] a plugin file named after a path that does not exist is reported as generated',
        downloaded && ownerOf(downloaded.fileName)?.kind === 'generated',
        ownerOf(downloaded?.fileName ?? '')?.name ?? 'no file',
    );
    check(
        '[asset-origins] only bundler helper code is reported as bundler runtime',
        data && data.modules.filter((item) => data.packages[item.packageId].kind === 'runtime').every((item) => item.kind === 'js'),
        data?.modules.filter((item) => data.packages[item.packageId].kind === 'runtime').map((item) => item.path).join(', '),
    );
}

async function scenarioFailOnWarnings(bundleReport) {
    const dir = path.join(WORK, 'duplicate');
    let error = null;
    try {
        await buildConsumer(dir, bundleReport({ outputPath: 'bundle-report.html', failOnWarnings: true }));
    } catch (caught) {
        error = caught;
    }
    check('[fail-on-warnings] the build fails when warnings are found', error && String(error.message ?? error).includes('dup-lib'));
}

async function scenarioEnabledSwitch(bundleReport) {
    const cases = [
        { name: 'enabled: false writes no report', options: { enabled: false }, expect: false },
        { name: 'FLUXO_BUNDLE_REPORT=false in .env turns the report off', options: {}, dotEnv: 'FLUXO_BUNDLE_REPORT=false\n', expect: false },
        { name: 'FLUXO_BUNDLE_REPORT=true in .env wins over enabled: false', options: { enabled: false }, dotEnv: 'FLUXO_BUNDLE_REPORT=true\n', expect: true },
        { name: 'FLUXO_BUNDLE_REPORT=false in .env.production applies to production builds', options: {}, dotEnvFile: '.env.production', dotEnv: 'FLUXO_BUNDLE_REPORT=false\n', expect: false },
        { name: 'FLUXO_BUNDLE_REPORT=false in the shell turns the report off', options: {}, env: 'false', expect: false },
        { name: 'an empty FLUXO_BUNDLE_REPORT falls back to the option', options: {}, dotEnv: 'FLUXO_BUNDLE_REPORT=\n', expect: true },
    ];
    const saved = process.env.FLUXO_BUNDLE_REPORT;
    for (const [index, testCase] of cases.entries()) {
        const files = { 'src/main.jsx': "document.title = 'plain';\n" };
        if (testCase.dotEnv !== undefined) files[testCase.dotEnvFile ?? '.env'] = testCase.dotEnv;
        const dir = createConsumer(`switch-${index}`, files, false);
        delete process.env.FLUXO_BUNDLE_REPORT;
        if (testCase.env !== undefined) process.env.FLUXO_BUNDLE_REPORT = testCase.env;
        try {
            await buildConsumer(dir, bundleReport(testCase.options));
        } finally {
            if (saved === undefined) delete process.env.FLUXO_BUNDLE_REPORT;
            else process.env.FLUXO_BUNDLE_REPORT = saved;
        }
        const written = fs.existsSync(path.join(dir, 'bundle-report.html'));
        check(`[switch] ${testCase.name}`, written === testCase.expect, `report ${written ? 'written' : 'not written'}`);
    }
}

async function main() {
    const esmPlugin = path.join(DIST, 'vite-plugin.js');
    const cjsPlugin = path.join(DIST, 'vite-plugin.cjs');
    if (!fs.existsSync(esmPlugin) || !fs.existsSync(path.join(DIST, 'bundle-report', 'report-app.js'))) {
        console.error(c.red('dist/vite-plugin.js or dist/bundle-report/report-app.js not found. Run `npm run build-lib` first.'));
        process.exit(2);
    }
    const { bundleReport } = await import(pathToFileURL(esmPlugin).href);
    const { bundleReport: bundleReportCjs } = createRequire(import.meta.url)(cjsPlugin);

    fs.mkdirSync(WORK, { recursive: true });
    delete process.env.FLUXO_BUNDLE_REPORT;
    console.log('\n' + c.bold('VITE PLUGIN BUNDLE REPORT SUITE'));

    await scenarioRealFluxo(bundleReport, 'esm');
    await scenarioRealFluxo(bundleReportCjs, 'cjs');
    await scenarioOutputUnchanged(bundleReport);
    await scenarioDuplicatePackage(bundleReport);
    await scenarioFailOnWarnings(bundleReport);
    await scenarioCssWithoutCode(bundleReport);
    await scenarioAssetOrigins(bundleReport);
    await scenarioEnabledSwitch(bundleReport);

    let failed = 0;
    for (const result of results) {
        if (result.ok) console.log(c.green(`  ✓ ${result.name}`));
        else {
            failed++;
            console.log(c.red(`  ✗ ${result.name}`) + (result.detail ? c.gray(`  (${result.detail})`) : ''));
        }
    }
    console.log(failed ? c.red(`\n  ${failed} of ${results.length} check(s) failed.\n`) : c.green(`\n  All ${results.length} checks passed.\n`));
    process.exit(failed ? 1 : 0);
}

main().catch((error) => {
    console.error(c.red(error?.stack ?? String(error)));
    process.exit(1);
});
