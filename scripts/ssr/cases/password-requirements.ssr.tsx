import { PasswordRequirements } from '../../../src/components/password-requirements';
import type { SsrSuite } from '../ssr-harness';

export const passwordRequirementsSsr: SsrSuite = {
    component: 'PasswordRequirements',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PasswordRequirements value="abc123" />,
            contains: ['eui-pwreq'],
        },
    ],
};
