import { PinInput } from '../../../src/components/pin-input';
import type { SsrSuite } from '../ssr-harness';

export const pinInputSsr: SsrSuite = {
    component: 'PinInput',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PinInput />,
            contains: ['eui-pin-input'],
        },
    ],
};
