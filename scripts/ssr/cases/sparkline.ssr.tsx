import { Sparkline } from '../../../src/components/sparkline';
import type { SsrSuite } from '../ssr-harness';

export const sparklineSsr: SsrSuite = {
    component: 'Sparkline',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Sparkline data={[3, 5, 2, 8, 6]} />,
            contains: ['eui-sparkline'],
        },
    ],
};
