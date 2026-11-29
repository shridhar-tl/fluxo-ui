import { InputGroup } from '../../../src/components/InputGroup';
import type { SsrSuite } from '../ssr-harness';

export const inputGroupSsr: SsrSuite = {
    component: 'InputGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <InputGroup><input aria-label="Amount" /></InputGroup>,
        },
    ],
};
