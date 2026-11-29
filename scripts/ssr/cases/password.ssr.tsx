import { Password } from '../../../src/components/Password';
import type { SsrSuite } from '../ssr-harness';

export const passwordSsr: SsrSuite = {
    component: 'Password',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Password placeholder="Password" />,
            contains: ['eui-password-wrap'],
        },
    ],
};
