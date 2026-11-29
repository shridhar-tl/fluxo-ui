import { AutocompleteMulti } from '../../../src/components/AutocompleteMulti';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const autocompleteMultiSsr: SsrSuite = {
    component: 'AutocompleteMulti',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <AutocompleteMulti items={listItems} value={['a']} placeholder="Search" />,
        },
    ],
};
