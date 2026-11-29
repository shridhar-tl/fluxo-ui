import { PasswordStrengthMeter } from '../../../src/components/password-strength';
import type { SsrSuite } from '../ssr-harness';

export const passwordStrengthMeterSsr: SsrSuite = {
    component: 'PasswordStrengthMeter',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PasswordStrengthMeter value="abc123!" />,
            contains: ['eui-pwsm'],
        },
    ],
};
