import { TouchRipple } from '../../../src/components/touch-ripple';
import type { SsrSuite } from '../ssr-harness';

export const touchRippleSsr: SsrSuite = {
    component: 'TouchRipple',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TouchRipple><button type="button">Tap</button></TouchRipple>,
            contains: ['eui-touch-ripple'],
        },
    ],
};
