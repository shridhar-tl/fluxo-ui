import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/*
 * Source-mode vite plugin suite (`fluxo-ui/vite-plugin`).
 *
 * Guarantee under test: a consumer decides whether fluxo-ui resolves to its
 * source or to the installed package, and that decision is honoured. The
 * FLUXO_USE_SOURCE environment variable (process env or a .env file) always wins
 * over the `useSource` option, in both directions, so a project that turns
 * source mode on in its vite config can still build against the published
 * package with `FLUXO_USE_SOURCE=false`.
 *
 * Runs against the built dist/vite-plugin.js (what consumers load). Each case
 * calls the plugin's `config` hook from an isolated temp project directory and
 * checks whether source aliases are returned.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '..', '..');
const PLUGIN = path.join(REPO, 'dist', 'vite-plugin.js');
const SOURCE = path.join(REPO, 'src');

const c = {
    green: (s) => `\x1b[32m${s}\x1b[0m`,
    red: (s) => `\x1b[31m${s}\x1b[0m`,
    gray: (s) => `\x1b[90m${s}\x1b[0m`,
    bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

const cases = [
    { name: 'source mode is on by default when the source folder exists', options: {}, expectSource: true },
    { name: 'useSource: false turns source mode off', options: { useSource: false }, expectSource: false },
    { name: 'FLUXO_USE_SOURCE=false turns source mode off', options: {}, env: { FLUXO_USE_SOURCE: 'false' }, expectSource: false },
    { name: 'FLUXO_USE_SOURCE=false wins over useSource: true', options: { useSource: true }, env: { FLUXO_USE_SOURCE: 'false' }, expectSource: false },
    { name: 'FLUXO_USE_SOURCE=true wins over useSource: false', options: { useSource: false }, env: { FLUXO_USE_SOURCE: 'true' }, expectSource: true },
    { name: 'FLUXO_USE_SOURCE=false in a .env file turns source mode off', options: {}, dotEnv: 'FLUXO_USE_SOURCE=false\n', expectSource: false },
    { name: 'an empty FLUXO_USE_SOURCE falls back to the option', options: { useSource: false }, env: { FLUXO_USE_SOURCE: '' }, expectSource: false },
    {
        name: 'a missing source folder leaves the installed package in use',
        options: { sourcePath: path.join(os.tmpdir(), 'fluxo-ui-no-such-source') },
        expectSource: false,
    },
];

async function runCase(fluxoUiSource, testCase) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fluxo-vite-plugin-'));
    const savedCwd = process.cwd();
    const savedEnv = { FLUXO_USE_SOURCE: process.env.FLUXO_USE_SOURCE, FLUXO_SOURCE_PATH: process.env.FLUXO_SOURCE_PATH };
    const savedWarn = console.warn;
    try {
        if (testCase.dotEnv) fs.writeFileSync(path.join(dir, '.env'), testCase.dotEnv);
        delete process.env.FLUXO_USE_SOURCE;
        delete process.env.FLUXO_SOURCE_PATH;
        Object.assign(process.env, testCase.env ?? {});
        process.chdir(dir);
        console.warn = () => {};
        const plugin = fluxoUiSource({ sourcePath: SOURCE, ...testCase.options });
        const result = plugin.config({}, { mode: 'production', command: 'build' });
        const aliases = result?.resolve?.alias ?? null;
        const usesSource = Boolean(aliases && aliases['fluxo-ui']);
        const pointsAtSource = !usesSource || path.resolve(aliases['fluxo-ui']) === path.join(SOURCE, 'components', 'index.ts');
        return { ok: usesSource === testCase.expectSource && pointsAtSource, usesSource };
    } finally {
        console.warn = savedWarn;
        process.chdir(savedCwd);
        for (const [k, v] of Object.entries(savedEnv)) {
            if (v === undefined) delete process.env[k];
            else process.env[k] = v;
        }
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

async function main() {
    if (!fs.existsSync(PLUGIN)) {
        console.error(c.red('dist/vite-plugin.js not found. Run `npm run build-lib` first.'));
        process.exit(2);
    }
    const { fluxoUiSource } = await import(pathToFileURL(PLUGIN).href);

    console.log('\n' + c.bold('VITE PLUGIN SOURCE-MODE SUITE'));
    let failed = 0;
    for (const testCase of cases) {
        const { ok, usesSource } = await runCase(fluxoUiSource, testCase);
        if (ok) console.log(c.green(`  ✓ ${testCase.name}`));
        else {
            failed++;
            console.log(c.red(`  ✗ ${testCase.name}`) + c.gray(`  (expected source mode ${testCase.expectSource ? 'on' : 'off'}, got ${usesSource ? 'on' : 'off'})`));
        }
    }
    console.log(failed ? c.red(`\n  ${failed} of ${cases.length} case(s) failed.\n`) : c.green(`\n  All ${cases.length} cases passed.\n`));
    process.exit(failed ? 1 : 0);
}

main();
