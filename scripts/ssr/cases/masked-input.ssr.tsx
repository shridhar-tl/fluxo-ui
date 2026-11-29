import { MaskedInput } from '../../../src/components/MaskedInput';
import type { SsrSuite } from '../ssr-harness';

export const maskedInputSsr: SsrSuite = {
    component: 'MaskedInput',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MaskedInput mask="(999) 999-9999" />,
            contains: ['eui-masked-input-wrap-outer'],
        },
    ],
};
