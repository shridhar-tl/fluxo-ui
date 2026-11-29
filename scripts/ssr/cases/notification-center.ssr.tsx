import { NotificationCenter } from '../../../src/components/notification-center';
import type { SsrSuite } from '../ssr-harness';

export const notificationCenterSsr: SsrSuite = {
    component: 'NotificationCenter',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <NotificationCenter items={[{ id: 'n1', title: 'Build passed', timestamp: '2026-01-15T09:00:00Z' }, { id: 'n2', title: 'New comment', read: true }]} />,
        },
    ],
};
