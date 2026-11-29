#!/usr/bin/env node
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIndexFromSource } from './mcp-index-builder.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');
const mcpOutDir = resolve(distDir, 'mcp');
const sourcePath = resolve(rootDir, 'src');

const main = () => {
    console.log('[build-mcp-index] extracting library metadata...');

    const index = buildIndexFromSource(sourcePath);
    const components = Object.values(index.components);

    if (!existsSync(mcpOutDir)) mkdirSync(mcpOutDir, { recursive: true });

    const indexPath = resolve(mcpOutDir, 'mcp-index.json');
    writeFileSync(indexPath, JSON.stringify(index, null, 2), 'utf-8');
    console.log(`[build-mcp-index] wrote ${indexPath}`);
    console.log(`[build-mcp-index]   components: ${components.length}`);
    console.log(`[build-mcp-index]   props-covered: ${components.filter((c) => Object.keys(c.props || {}).length > 0).length}`);
    console.log(`[build-mcp-index]   import paths resolved: ${components.filter((c) => c.importFrom).length}`);
    console.log(`[build-mcp-index]   tokens: ${index.themes.tokens.length}`);
    console.log(`[build-mcp-index]   examples: ${components.reduce((n, c) => n + (c.examples?.length || 0), 0)}`);
    console.log(`[build-mcp-index]   store API groups: ${Object.keys(index.storeApi.groups).length}`);
    console.log(`[build-mcp-index]   store examples: ${Object.values(index.storeApi.examples).reduce((n, list) => n + list.length, 0)}`);

    for (const [src, dest] of [
        ['mcp-server.mjs', 'server.mjs'],
        ['mcp-index-builder.mjs', 'mcp-index-builder.mjs'],
    ]) {
        copyFileSync(resolve(__dirname, src), resolve(mcpOutDir, dest));
        console.log(`[build-mcp-index] copied ${src} to ${resolve(mcpOutDir, dest)}`);
    }
};

main();
