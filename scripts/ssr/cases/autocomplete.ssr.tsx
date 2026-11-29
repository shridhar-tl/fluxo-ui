import { Autocomplete } from '../../../src/components/Autocomplete';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const autocompleteSsr: SsrSuite = {
    component: 'Autocomplete',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Autocomplete items={listItems} placeholder="Search" />,
        },
    ],
};
