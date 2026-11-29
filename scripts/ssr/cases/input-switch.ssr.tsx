import { InputSwitch } from '../../../src/components/InputSwitch';
import type { SsrSuite } from '../ssr-harness';

export const inputSwitchSsr: SsrSuite = {
    component: 'InputSwitch',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <InputSwitch label="Notifications" />,
        },
    ],
};
