import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { proseClass } from './bundle-report-story-format';

const configCode = `// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { bundleReport } from 'fluxo-ui/vite-plugin';

export default defineConfig({
  plugins: [
    react(),
    bundleReport({ outputPath: 'reports/bundle-report.html' }),
  ],
});`;

const buildCode = `npm run build
# The report is written to reports/bundle-report.html`;

const gitignoreCode = `# .gitignore
/reports`;

const SetupSection: React.FC = () => (
    <section id="setup">
        <h2>Setup</h2>
        <p className={proseClass}>
            The plugin ships with <code>fluxo-ui</code>; there is nothing else to install. Import it from <code>fluxo-ui/vite-plugin</code> and add it
            to the <code>plugins</code> list of your Vite config.
        </p>
        <CodeBlock code={configCode} language="tsx" />
        <p className={`${proseClass} mt-5`}>
            Run your normal production build. The report is written once the build finishes, and the console prints its path with the largest
            packages.
        </p>
        <CodeBlock code={buildCode} language="bash" />
        <p className={`${proseClass} mt-5`}>
            Write the report outside <code>build.outDir</code> so it is not deployed with your app, and keep its folder out of version control.
        </p>
        <CodeBlock code={gitignoreCode} language="bash" />
    </section>
);

export default SetupSection;
