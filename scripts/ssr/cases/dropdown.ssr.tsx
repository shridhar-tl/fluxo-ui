import { Dropdown } from '../../../src/components/Dropdown';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const dropdownSsr: SsrSuite = {
    component: 'Dropdown',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Dropdown options={listItems} value="b" placeholder="Pick one" />,
        },
    ],
};
