import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { proseClass } from './bundle-report-story-format';
import { DefinitionList, type DefinitionItem } from './DefinitionList';

const oneImportCode = `// src/main.tsx
import { Button } from 'fluxo-ui';`;

const moreImportsCode = `// src/main.tsx
import { Button, Table } from 'fluxo-ui';
import { BarChart } from 'fluxo-ui/charts';`;

const steps = [
    {
        title: 'Start with one import',
        body: 'Build with a single component. The fluxo-ui tab lists Button with the helpers and styles it needs, and nothing else from the library.',
        code: oneImportCode,
    },
    {
        title: 'Add what you need',
        body: 'Import more components and rebuild. Each new component appears with its JavaScript and CSS, and the components it needs show who uses them, such as Pagination used by Table.',
        code: moreImportsCode,
    },
];

const signals: DefinitionItem[] = [
    {
        label: 'Imported by your code',
        text: 'Your source imports this component directly. Remove the import and it leaves the bundle.',
    },
    {
        label: 'Used by another component',
        text: 'Another fluxo-ui component needs it. It stays as long as that component does, and is shared rather than copied.',
    },
    {
        label: 'Styles without code',
        text: 'A component is imported but never used, so its JavaScript was shaken out while its CSS stayed. The Findings tab points to the import to remove.',
    },
    {
        label: 'Not listed',
        text: 'Anything absent from the report was removed by the bundler and costs your users nothing.',
    },
];

const TreeShakingSection: React.FC = () => (
    <section id="tree-shaking">
        <h2>Understanding Tree Shaking</h2>
        <p className={proseClass}>
            Tree shaking is the bundler removing code your app never uses. It happens out of sight, so it is hard to know how much of a library you
            really ship. The report lists only what survived, so you can check it after every change.
        </p>
        <div className="space-y-6 mb-6">
            {steps.map((step, index) => (
                <div key={step.title}>
                    <h3 className="mb-2">
                        {index + 1}. {step.title}
                    </h3>
                    <p className={proseClass}>{step.body}</p>
                    <CodeBlock code={step.code} language="tsx" />
                </div>
            ))}
        </div>
        <h3 className="mb-3">Reading the fluxo-ui tab</h3>
        <DefinitionList items={signals} />
    </section>
);

export default TreeShakingSection;
