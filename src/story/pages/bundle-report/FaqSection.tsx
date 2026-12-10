import React from 'react';

import { DefinitionList, type DefinitionItem } from './DefinitionList';

const questions: DefinitionItem[] = [
    {
        label: 'Does it work without fluxo-ui components',
        text: 'Yes. The package, file and findings views work for any Vite app. The fluxo-ui tab lists the components only when the app uses them.',
    },
    {
        label: 'Is the report safe to share',
        text: 'The report holds file paths and sizes, not your source code. It is one HTML file with no external requests, so you can attach it to an issue or a pull request.',
    },
    {
        label: 'Does it run in dev mode',
        text: 'No. It runs only for vite build, and only for the client build when your config also builds for the server.',
    },
];

const FaqSection: React.FC = () => (
    <section id="faq">
        <h2>FAQ</h2>
        <DefinitionList items={questions} />
    </section>
);

export default FaqSection;
