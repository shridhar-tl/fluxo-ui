import { CommandPalette } from '../../../src/components/command-palette';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;
const commands = [
    { id: 'open', title: 'Open file', onSelect: noop },
    { id: 'save', title: 'Save file', onSelect: noop },
];

export const commandPaletteSsr: SsrSuite = {
    component: 'CommandPalette',
    cases: [
        {
            name: 'renders nothing while closed',
            render: () => <CommandPalette commands={commands} />,
            allowEmpty: true,
        },
        {
            name: 'renders the open palette',
            render: () => <CommandPalette commands={commands} open onOpenChange={noop} />,
            allowEmpty: true,
        },
    ],
};
