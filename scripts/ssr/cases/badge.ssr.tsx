import { Badge } from '../../../src/components/badge';
import type { SsrSuite } from '../ssr-harness';

export const badgeSsr: SsrSuite = {
    component: 'Badge',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Badge count={4}>Inbox</Badge>,
            contains: ['eui-badge-wrapper'],
        },
    ],
};
