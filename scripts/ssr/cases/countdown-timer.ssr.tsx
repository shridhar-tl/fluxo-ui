import { CountdownTimer } from '../../../src/components/countdown-timer';
import type { SsrSuite } from '../ssr-harness';

export const countdownTimerSsr: SsrSuite = {
    component: 'CountdownTimer',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CountdownTimer duration={90} />,
            contains: ['eui-countdown-timer'],
        },
    ],
};
