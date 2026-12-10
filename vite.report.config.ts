import { resolve } from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
    publicDir: false,
    define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
        outDir: resolve(import.meta.dirname, 'dist/bundle-report'),
        emptyOutDir: true,
        cssCodeSplit: false,
        sourcemap: false,
        target: 'es2020',
        minify: true,
        cssMinify: true,
        copyPublicDir: false,
        lib: {
            entry: resolve(import.meta.dirname, 'src/plugins/vite/bundle-report/app/main.tsx'),
            formats: ['iife'],
            name: 'FluxoBundleReport',
            fileName: () => 'report-app.js',
            cssFileName: 'report-app',
        },
        rollupOptions: {
            checks: { bundlerTimings: false },
        },
    },
    plugins: [
        react(),
        svgr({
            include: '**/*.svg?react',
        }),
    ],
});
