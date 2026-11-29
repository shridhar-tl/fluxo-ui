import { ActivityGauge } from '../../../src/components/activity-gauge';
import type { SsrSuite } from '../ssr-harness';

export const activityGaugeSsr: SsrSuite = {
    component: 'ActivityGauge',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ActivityGauge series={[{ name: 'Move', value: 320, max: 500 }, { name: 'Exercise', value: 20, max: 30 }]} />,
            contains: ['eui-activity-gauge'],
        },
    ],
};
