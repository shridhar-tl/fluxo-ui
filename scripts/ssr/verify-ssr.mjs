import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import reactPlugin from '@vitejs/plugin-react';
import { build } from 'vite';
import svgr from 'vite-plugin-svgr';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const outDir = path.join(repo, 'node_modules', '.cache', 'fluxo-ssr-suite');
const entry = path.join(here, 'run-ssr-cases.ts');
const filterArg = process.argv.slice(2).find((arg) => arg.startsWith('--component='));

console.log('\u001b[1mSSR suite — every case renders with react-dom/server in Node (no DOM), twice, and must match byte for byte.\u001b[0m');

fs.rmSync(outDir, { recursive: true, force: true });

try {
    await build({
        configFile: false,
        root: repo,
        logLevel: 'error',
        plugins: [reactPlugin(), svgr({ include: '**/*.svg?react' })],
        build: {
            ssr: entry,
            outDir,
            emptyOutDir: true,
            minify: false,
            rollupOptions: { output: { entryFileNames: 'run-ssr-cases.mjs' } },
        },
    });
} catch (error) {
    console.error('\u001b[31m  FAIL — the SSR test bundle did not build.\u001b[0m');
    console.error(error);
    process.exit(1);
}

const env = { ...process.env, NODE_ENV: 'production' };
if (filterArg) env.SSR_FILTER = filterArg.slice('--component='.length);

const run = spawnSync(process.execPath, [path.join(outDir, 'run-ssr-cases.mjs')], { cwd: outDir, stdio: 'inherit', env });

fs.rmSync(outDir, { recursive: true, force: true });
process.exit(run.status ?? 1);
