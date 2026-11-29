import { SelectButton } from '../../../src/components/SelectButton';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const selectButtonSsr: SsrSuite = {
    component: 'SelectButton',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SelectButton items={listItems} value="a" />,
            contains: ['eui-select-button'],
        },
    ],
};
