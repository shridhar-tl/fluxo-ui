import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { proseClass } from './bundle-report-story-format';

const ciCode = `bundleReport({
  outputPath: 'reports/bundle-report.html',
  failOnWarnings: true,
})`;

const CiSection: React.FC = () => (
    <section id="ci">
        <h2>Checking in CI</h2>
        <p className={proseClass}>
            Set <code>failOnWarnings</code> to fail the build when the Findings tab reports a problem, such as a package bundled twice or fluxo-ui
            styles bundled without their code. The build log names each finding, and the report is still written so you can open it from your CI
            artifacts.
        </p>
        <CodeBlock code={ciCode} language="tsx" />
    </section>
);

export default CiSection;
