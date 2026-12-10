import React from 'react';

import { proseClass } from './bundle-report-story-format';
import { DefinitionList, type DefinitionItem } from './DefinitionList';

const tabs: DefinitionItem[] = [
    { label: 'Overview', text: 'A treemap of every package and file, the share of each package, and the largest output files.' },
    { label: 'fluxo-ui', text: 'Each fluxo-ui component in the bundle with its JavaScript and CSS size, and why it was included.' },
    { label: 'Packages', text: 'Every package and the source files it contributes, with raw, gzip and brotli sizes.' },
    { label: 'Output files', text: 'Every file in your build output and the source files inside it.' },
    { label: 'Findings', text: 'Packages bundled more than once, and fluxo-ui styles bundled without the code that uses them.' },
];

const groups: DefinitionItem[] = [
    { label: 'Your code', text: 'Files from your own project, including images and fonts you import.' },
    { label: 'Packages', text: 'Each npm package, by name and version. Fonts and images referenced from a package stylesheet count toward that package.' },
    { label: 'Bundler runtime', text: 'Helper code that Vite and Rolldown add, such as the module preload polyfill.' },
    { label: 'Generated files', text: 'Files a plugin writes with no source file behind them, such as downloaded web fonts.' },
];

const ReadingSection: React.FC = () => (
    <section id="reading">
        <h2>Reading the Report</h2>
        <p className={proseClass}>
            The header shows the total size and lets you switch between raw, gzip and brotli sizes. Compressed sizes are measured on the real output
            files, so they match what your users download.
        </p>
        <h3 className="mb-3">Tabs</h3>
        <DefinitionList items={tabs} />
        <h3 className="mb-3">Where each byte is counted</h3>
        <p className={proseClass}>Every byte of the output is assigned to exactly one group, so the totals always add up to the size on disk.</p>
        <DefinitionList items={groups} />
    </section>
);

export default ReadingSection;
