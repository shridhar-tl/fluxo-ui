import { DashboardLayout } from '../../../src/components/dashboard-layout';
import type { SsrSuite } from '../ssr-harness';

export const dashboardLayoutSsr: SsrSuite = {
    component: 'DashboardLayout',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DashboardLayout widgets={[{ id: 'w1', title: 'Revenue', children: <div>Revenue</div> }, { id: 'w2', title: 'Users', children: <div>Users</div> }]} />,
            contains: ['eui-dashboard-layout'],
        },
    ],
};
