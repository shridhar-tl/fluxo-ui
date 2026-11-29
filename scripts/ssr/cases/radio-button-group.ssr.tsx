import { RadioButtonGroup } from '../../../src/components/RadioButton';
import type { SsrSuite } from '../ssr-harness';

const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const radioButtonGroupSsr: SsrSuite = {
    component: 'RadioButtonGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <RadioButtonGroup items={listItems} value="a" />,
            contains: ['eui-radio-group'],
        },
    ],
};
