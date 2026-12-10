import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { proseClass } from './bundle-report-story-format';

const envCode = `# .env
FLUXO_BUNDLE_REPORT=false`;

const shellCode = 'FLUXO_BUNDLE_REPORT=true npm run build';

const configCode = `bundleReport({
  enabled: false,
  outputPath: 'reports/bundle-report.html',
})`;

const ToggleSection: React.FC = () => (
    <section id="toggle">
        <h2>Turning It On and Off</h2>
        <p className={proseClass}>
            Keep the plugin in your config and switch it with the <code>FLUXO_BUNDLE_REPORT</code> environment variable. Set it in a{' '}
            <code>.env</code> file, a mode file such as <code>.env.production</code>, or the shell. <code>true</code> writes the report and{' '}
            <code>false</code> skips it.
        </p>
        <CodeBlock code={envCode} language="bash" />
        <p className={`${proseClass} mt-5`}>
            The variable takes priority over the <code>enabled</code> option. A common setup is to leave the report off in the config and turn it on
            for a single build:
        </p>
        <CodeBlock code={configCode} language="tsx" />
        <div className="mt-4">
            <CodeBlock code={shellCode} language="bash" />
        </div>
    </section>
);

export default ToggleSection;
