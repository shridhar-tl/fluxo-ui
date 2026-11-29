import { Timeline } from '../../../src/components/timeline';
import type { SsrSuite } from '../ssr-harness';

export const timelineSsr: SsrSuite = {
    component: 'Timeline',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Timeline events={[{ id: 'e1', title: 'Created', timestamp: 'Jan 5' }, { id: 'e2', title: 'Shipped', timestamp: 'Jan 9' }]} />,
            contains: ['eui-timeline'],
        },
    ],
};
