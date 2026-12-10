import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/*
 * Package-exports integrity suite.
 *
 * Guarantee under test: every path the published package advertises actually
 * exists in dist/, so a consumer never hits a "module not found" / "ENOENT" the
 * moment they import a subpath, a `types` file, a `require` build, ./styles, or
 * the bin. Also guards the CLAUDE.md sync invariant between the root
 * package.json `exports` and the source aliases in src/plugins/vite/index.ts.
 *
 * Three checks, each with explicit pass criteria and a clear failure message:
 *
 *   CHECK 1  dist exports resolve — every target of every export condition
 *            (types/import/require + plain string targets like ./styles and
 *            ./mcp-index.json) in the SHIPPED dist/package.json exists on disk,
 *            plus main/module/types/bin.
 *   CHECK 2  root exports resolve — every target in the root package.json
 *            exports exists (it points at ./dist/... and is what gets rewritten
 *            into the shipped manifest).
 *   CHECK 3  exports ↔ vite-plugin alias sync — every runtime/type subpath in
 *            the root exports has a matching alias in src/plugins/vite/index.ts
 *            (so FLUXO_USE_SOURCE consumers can resolve it). Non-code targets
 *            (.css/.json) and ./vite-plugin (the bootstrap plugin itself) are
 *            exempt.
 *   CHECK 4  no phantom runtime dependency.
 *   CHECK 5  subpath-owned components stay off the root entry — a component
 *            family that has its own subpath (charts, editors, chat, draw,
 *            report-builder/viewer) is exported ONLY from that subpath: the
 *            root barrel source must not re-export its folders, and the built
 *            root entry must share no runtime export with it.
 *   CHECK 6  MCP index import paths — every component the shipped MCP index
 *            lists is really exported by the entry in its `importFrom`, and
 *            every local module the MCP server imports ships next to it, and
 *            the index lists the theme tokens and breakpoints.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '..', '..');
const DIST = path.join(REPO, 'dist');

const args = new Set(process.argv.slice(2));
const NO_BUILD = args.has('--no-build') || process.env.EXPORTS_TEST_NO_BUILD === '1';

// Subpaths that intentionally have no source alias in the vite plugin.
//  - ./vite-plugin is the plugin a consumer adds to TURN ON source mode; it must
//    load from the installed package, so aliasing it to source is circular.
const ALIAS_EXEMPT_SUBPATHS = new Set(['./vite-plugin']);

const ROOT_BARREL = path.join(REPO, 'src', 'components', 'index.ts');
const COMPONENTS_DIR = path.join(REPO, 'src', 'components');

// Component families published under their own subpath, with the source barrel
// that defines each family.
const SUBPATH_FAMILIES = {
    './charts': 'src/charts/index.ts',
    './editors': 'src/editors/index.ts',
    './chat': 'src/components/chat/index.ts',
    './draw': 'src/components/canvas-draw/index.ts',
    './report-builder': 'src/components/report-builder/index.ts',
    './report-viewer': 'src/components/report-builder/report-viewer-index.ts',
};

const reExportRe = /export\s[^;]*?from\s*['"](\.[^'"]+)['"]/g;

const c = {
    green: (s) => `\x1b[32m${s}\x1b[0m`,
    red: (s) => `\x1b[31m${s}\x1b[0m`,
    yellow: (s) => `\x1b[33m${s}\x1b[0m`,
    gray: (s) => `\x1b[90m${s}\x1b[0m`,
    bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

function runBuildLib() {
    console.log(c.gray('› Running `npm run build-lib` (the dist under test)…'));
    execSync('npm run build-lib', { cwd: REPO, stdio: 'inherit' });
}

// Collect [subpath, condition, target] tuples from an exports map.
function exportTargets(exportsObj) {
    const out = [];
    for (const [subpath, value] of Object.entries(exportsObj || {})) {
        if (typeof value === 'string') {
            out.push({ subpath, condition: 'default', target: value });
        } else if (value && typeof value === 'object') {
            for (const [condition, target] of Object.entries(value)) {
                if (typeof target === 'string') out.push({ subpath, condition, target });
            }
        }
    }
    return out;
}

function checkManifestTargets(pkgPath, baseDir, label) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    const missing = [];
    const checkOne = (target, where) => {
        if (!target || typeof target !== 'string') return;
        const abs = path.resolve(baseDir, target.replace(/^\.\//, ''));
        if (!fs.existsSync(abs)) missing.push({ where, target, abs });
    };

    for (const t of exportTargets(pkg.exports)) checkOne(t.target, `exports["${t.subpath}"].${t.condition}`);
    checkOne(pkg.main, 'main');
    checkOne(pkg.module, 'module');
    checkOne(pkg.types, 'types');
    if (pkg.bin && typeof pkg.bin === 'object') for (const [k, v] of Object.entries(pkg.bin)) checkOne(v, `bin["${k}"]`);
    else if (typeof pkg.bin === 'string') checkOne(pkg.bin, 'bin');

    const total =
        exportTargets(pkg.exports).length +
        ['main', 'module', 'types'].filter((k) => pkg[k]).length +
        (pkg.bin ? Object.keys(typeof pkg.bin === 'object' ? pkg.bin : { bin: 1 }).length : 0);

    return { label, missing, total };
}

function checkAliasSync() {
    const rootPkg = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf-8'));
    const pluginSrc = fs.readFileSync(path.join(REPO, 'src', 'plugins', 'vite', 'index.ts'), 'utf-8');
    const aliasKeys = new Set([...pluginSrc.matchAll(/aliases\[['"]([^'"]+)['"]\]/g)].map((m) => m[1]));

    const missingAliases = [];
    for (const [subpath, value] of Object.entries(rootPkg.exports || {})) {
        // Only runtime/type subpaths need an alias. Plain-string (.css/.json) targets don't.
        const isCodeSubpath = value && typeof value === 'object' && (value.import || value.types);
        if (!isCodeSubpath) continue;
        if (ALIAS_EXEMPT_SUBPATHS.has(subpath)) continue;
        const aliasKey = subpath === '.' ? 'fluxo-ui' : `fluxo-ui/${subpath.replace(/^\.\//, '')}`;
        if (!aliasKeys.has(aliasKey)) missingAliases.push({ subpath, aliasKey });
    }
    return { missingAliases, aliasCount: aliasKeys.size };
}

function componentFolderOf(file) {
    const rel = path.relative(COMPONENTS_DIR, file);
    if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
    return rel.split(path.sep)[0].replace(/\.(tsx?|jsx?)$/, '');
}

// The src/components folders a family owns: its own folder when the barrel
// lives inside one, otherwise every folder the barrel re-exports.
function familyFolders(barrelFile) {
    const own = componentFolderOf(barrelFile);
    if (own) return new Set([own]);
    const src = fs.readFileSync(barrelFile, 'utf-8');
    const folders = new Set();
    for (const m of src.matchAll(reExportRe)) {
        const folder = componentFolderOf(path.resolve(path.dirname(barrelFile), m[1]));
        if (folder) folders.add(folder);
    }
    return folders;
}

function runtimeExports(jsFile) {
    if (!fs.existsSync(jsFile)) return new Set();
    const src = fs.readFileSync(jsFile, 'utf-8');
    const names = new Set();
    for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) {
        for (const part of m[1].split(',')) {
            const name = part.trim().split(/\s+as\s+/).pop();
            if (name && name !== 'default') names.add(name);
        }
    }
    return names;
}

function checkFamiliesOffRoot() {
    const distPkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
    const rootFolders = new Map();
    for (const m of fs.readFileSync(ROOT_BARREL, 'utf-8').matchAll(reExportRe)) {
        const folder = componentFolderOf(path.resolve(path.dirname(ROOT_BARREL), m[1]));
        if (folder) rootFolders.set(folder, m[1]);
    }
    const rootRuntime = runtimeExports(path.join(DIST, distPkg.exports['.'].import));

    const sourceLeaks = [];
    const runtimeLeaks = [];
    const missing = [];
    for (const [subpath, barrel] of Object.entries(SUBPATH_FAMILIES)) {
        const entry = distPkg.exports[subpath];
        if (!entry || !fs.existsSync(path.join(REPO, barrel))) {
            missing.push(subpath);
            continue;
        }
        for (const folder of familyFolders(path.join(REPO, barrel))) {
            if (rootFolders.has(folder)) sourceLeaks.push({ subpath, folder, spec: rootFolders.get(folder) });
        }
        const shared = [...runtimeExports(path.join(DIST, entry.import))].filter((n) => rootRuntime.has(n));
        if (shared.length) runtimeLeaks.push({ subpath, shared });
    }
    return { sourceLeaks, runtimeLeaks, missing, familyCount: Object.keys(SUBPATH_FAMILIES).length };
}

function collectBareImports(dir) {
    const bare = new Set();
    const bareImportRe = /(?:from\s*|import\s*|require\(\s*)['"]([^'".][^'"]*)['"]/g;
    const walk = (d) => {
        for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
            const full = path.join(d, ent.name);
            if (ent.isDirectory()) walk(full);
            else if (/\.(js|cjs|mjs)$/.test(ent.name)) {
                const src = fs.readFileSync(full, 'utf-8');
                let m;
                bareImportRe.lastIndex = 0;
                while ((m = bareImportRe.exec(src))) {
                    const spec = m[1];
                    if (spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('node:')) continue;
                    const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
                    bare.add(pkg);
                }
            }
        }
    };
    walk(dir);
    return bare;
}

function checkBundledNotDeclared() {
    const distPkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
    const declared = Object.keys(distPkg.dependencies || {});
    if (declared.length === 0) return { phantom: [], declaredCount: 0 };
    const bare = collectBareImports(DIST);
    const phantom = declared.filter((dep) => !bare.has(dep));
    return { phantom, declaredCount: declared.length };
}

function checkMcpImportPaths() {
    const distPkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
    const mcpDir = path.join(DIST, 'mcp');
    const index = JSON.parse(fs.readFileSync(path.join(mcpDir, 'mcp-index.json'), 'utf-8'));
    const owners = new Map();
    for (const subpath of ['.', ...Object.keys(SUBPATH_FAMILIES)]) {
        const spec = subpath === '.' ? distPkg.name : `${distPkg.name}/${subpath.slice(2)}`;
        for (const name of runtimeExports(path.join(DIST, distPkg.exports[subpath].import))) {
            if (!/^[A-Z]/.test(name)) continue;
            if (!owners.has(name)) owners.set(name, new Set());
            owners.get(name).add(spec);
        }
    }
    const wrong = [];
    for (const [name, specs] of owners) {
        const component = index.components[name];
        if (component && !specs.has(component.importFrom)) wrong.push({ name, importFrom: component.importFrom, expected: [...specs] });
    }
    const serverSrc = fs.readFileSync(path.join(mcpDir, 'server.mjs'), 'utf-8');
    const missingModules = [...serverSrc.matchAll(/from\s*['"](\.[^'"]+)['"]/g)]
        .map((m) => m[1])
        .filter((spec) => !fs.existsSync(path.resolve(mcpDir, spec)));
    const emptyTheme = ['tokens', 'breakpoints'].filter((key) => !index.themes?.[key]?.length);
    return { wrong, missingModules, emptyTheme, checked: [...owners.keys()].filter((n) => index.components[n]).length };
}

function main() {
    if (!NO_BUILD) runBuildLib();
    else console.log(c.yellow('› --no-build: testing the existing dist/ as-is.'));

    if (!fs.existsSync(path.join(DIST, 'package.json'))) {
        console.error(c.red('No dist build found. Run `npm run build-lib` first or omit --no-build.'));
        process.exit(2);
    }

    const distCheck = checkManifestTargets(path.join(DIST, 'package.json'), DIST, 'dist/package.json (shipped)');
    const rootCheck = checkManifestTargets(path.join(REPO, 'package.json'), REPO, 'package.json (root)');
    const alias = checkAliasSync();
    const bundledDeps = checkBundledNotDeclared();
    const families = checkFamiliesOffRoot();
    const familiesOk = families.sourceLeaks.length === 0 && families.runtimeLeaks.length === 0 && families.missing.length === 0;
    const mcp = checkMcpImportPaths();
    const mcpOk = mcp.wrong.length === 0 && mcp.missingModules.length === 0 && mcp.emptyTheme.length === 0;

    console.log('\n' + c.bold('═'.repeat(78)));
    console.log(c.bold('  PACKAGE EXPORTS INTEGRITY REPORT'));
    console.log(c.bold('═'.repeat(78)));

    let failed = false;

    for (const [n, chk] of [
        ['CHECK 1', distCheck],
        ['CHECK 2', rootCheck],
    ]) {
        console.log(
            '\n' +
                c.bold(`${n} — ${chk.label}: `) +
                c.gray('every advertised target (exports conditions + main/module/types/bin) must exist on disk.')
        );
        if (chk.missing.length === 0) {
            console.log(c.green(`  ✓ PASS — all ${chk.total} advertised target(s) exist.`));
        } else {
            failed = true;
            console.log(c.red(`  ✗ FAIL — ${chk.missing.length} advertised target(s) DO NOT exist:`));
            for (const m of chk.missing) console.log(c.red(`    • ${m.where} → "${m.target}"`) + c.gray(`  (missing: ${m.abs})`));
            console.log(c.gray('    Fix: a consumer importing this would hit ENOENT. Remove the export or build the missing file.'));
        }
    }

    console.log(
        '\n' +
            c.bold('CHECK 3 — exports ↔ vite-plugin alias sync: ') +
            c.gray('every code subpath in root exports needs a matching alias in src/plugins/vite/index.ts.')
    );
    if (alias.missingAliases.length === 0) {
        console.log(c.green(`  ✓ PASS — every code subpath has a source alias (${alias.aliasCount} aliases defined).`));
    } else {
        failed = true;
        console.log(c.red(`  ✗ FAIL — ${alias.missingAliases.length} code subpath(s) have no source alias:`));
        for (const m of alias.missingAliases)
            console.log(c.red(`    • exports["${m.subpath}"]`) + c.gray(` needs aliases['${m.aliasKey}'] in src/plugins/vite/index.ts`));
        console.log(
            c.gray(
                '    Fix: FLUXO_USE_SOURCE consumers cannot resolve this subpath to source without it ' +
                    '(or add it to ALIAS_EXEMPT_SUBPATHS if it is a bootstrap-only entry).'
            )
        );
    }

    console.log(
        '\n' +
            c.bold('CHECK 4 — no phantom runtime dependency: ') +
            c.gray('every package in dist dependencies must be a real external import, never one bundled into the output.')
    );
    if (bundledDeps.phantom.length === 0) {
        console.log(c.green(`  ✓ PASS — ${bundledDeps.declaredCount} declared dependency(ies), each is a genuine external import.`));
    } else {
        failed = true;
        console.log(c.red(`  ✗ FAIL — ${bundledDeps.phantom.length} declared dependency(ies) are bundled into the output, not imported externally:`));
        for (const dep of bundledDeps.phantom)
            console.log(c.red(`    • "${dep}"`) + c.gray('  is bundled into dist chunks — a consumer would install an unused second copy.'));
        console.log(c.gray('    Fix: remove it from the dist package.json dependencies (it is shipped inside the bundle already).'));
    }

    console.log(
        '\n' +
            c.bold('CHECK 5 — subpath-owned components stay off the root entry: ') +
            c.gray('a component family with its own subpath is exported only from that subpath.')
    );
    if (familiesOk) {
        console.log(c.green(`  ✓ PASS — ${families.familyCount} subpath families, none re-exported from the root entry.`));
    } else {
        failed = true;
        console.log(c.red('  ✗ FAIL — the root entry exposes components owned by a dedicated subpath:'));
        for (const subpath of families.missing)
            console.log(c.red(`    • ${subpath}`) + c.gray('  is listed in SUBPATH_FAMILIES but has no dist export or source barrel'));
        for (const l of families.sourceLeaks)
            console.log(c.red(`    • src/components/index.ts re-exports '${l.spec}'`) + c.gray(`  (folder "${l.folder}" belongs to fluxo-ui/${l.subpath.slice(2)})`));
        for (const l of families.runtimeLeaks)
            console.log(c.red(`    • the root entry and fluxo-ui/${l.subpath.slice(2)} both export: ${l.shared.join(', ')}`));
        console.log(c.gray('    Fix: remove the re-export from src/components/index.ts; consumers import the family from its subpath.'));
    }

    console.log(
        '\n' +
            c.bold('CHECK 6 — MCP index import paths: ') +
            c.gray('the MCP index tells assistants the entry that really exports each component, and lists the theme tokens.')
    );
    if (mcpOk) {
        console.log(c.green(`  ✓ PASS — ${mcp.checked} component import path(s) match the entry that exports them.`));
    } else {
        failed = true;
        for (const w of mcp.wrong)
            console.log(c.red(`    • ${w.name}: importFrom ${JSON.stringify(w.importFrom)}`) + c.gray(`  (exported by ${w.expected.join(', ')})`));
        for (const spec of mcp.missingModules) console.log(c.red(`    • dist/mcp/server.mjs imports '${spec}', which is not shipped`));
        for (const key of mcp.emptyTheme) console.log(c.red(`    • the MCP index has no theme ${key}`) + c.gray('  (the builder reads a file that no longer defines them)'));
        console.log(c.gray('    Fix: resolve import paths in scripts/mcp-index-builder.mjs and copy every server module in scripts/build-mcp-index.mjs.'));
    }

    console.log('\n' + c.bold('─'.repeat(78)));
    console.log(c.bold('  SUMMARY'));
    const line = (label, ok, extra) =>
        console.log(`  ${ok ? c.green('PASS') : c.red('FAIL')}  ${label}${extra ? c.gray('  ' + extra) : ''}`);
    line('CHECK 1 dist exports resolve', distCheck.missing.length === 0, `${distCheck.total} targets`);
    line('CHECK 2 root exports resolve', rootCheck.missing.length === 0, `${rootCheck.total} targets`);
    line('CHECK 3 exports ↔ alias sync', alias.missingAliases.length === 0, `${alias.aliasCount} aliases`);
    line('CHECK 4 no phantom runtime dep', bundledDeps.phantom.length === 0, `${bundledDeps.declaredCount} declared`);
    line('CHECK 5 families off root', familiesOk, `${families.familyCount} families`);
    line('CHECK 6 MCP import paths', mcpOk, `${mcp.checked} components`);
    console.log(c.bold('─'.repeat(78)) + '\n');

    process.exit(failed ? 1 : 0);
}

main();
