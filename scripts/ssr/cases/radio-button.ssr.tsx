import { RadioButton } from '../../../src/components/RadioButton';
import type { SsrSuite } from '../ssr-harness';

export const radioButtonSsr: SsrSuite = {
    component: 'RadioButton',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <RadioButton label="Option" value="a" />,
        },
    ],
};
