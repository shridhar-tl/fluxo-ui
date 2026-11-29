import { MultiStateCheckbox } from '../../../src/components/MultiStateCheckbox';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const multiStateCheckboxSsr: SsrSuite = {
    component: 'MultiStateCheckbox',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MultiStateCheckbox items={listItems} value="a" />,
        },
    ],
};
