import { ResourceTimeline } from '../../../src/components/resource-timeline';
import type { SsrSuite } from '../ssr-harness';

export const resourceTimelineSsr: SsrSuite = {
    component: 'ResourceTimeline',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ResourceTimeline resources={[{ id: 'r1', name: 'Room A' }, { id: 'r2', name: 'Room B' }]} events={[{ id: 'e1', resourceId: 'r1', start: '2026-01-05', end: '2026-01-07', title: 'Workshop' }]} startDate="2026-01-01" endDate="2026-01-14" />,
            contains: ['eui-rt'],
        },
    ],
};
