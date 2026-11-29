import { Multiselect } from '../../../src/components/Multiselect';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const multiselectSsr: SsrSuite = {
    component: 'Multiselect',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Multiselect options={listItems} value={['a']} placeholder="Pick" />,
        },
    ],
};
