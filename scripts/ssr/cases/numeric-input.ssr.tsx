import { NumericInput } from '../../../src/components/NumericInput';
import type { SsrSuite } from '../ssr-harness';

export const numericInputSsr: SsrSuite = {
    component: 'NumericInput',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <NumericInput value={42} />,
        },
    ],
};
