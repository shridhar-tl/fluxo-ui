import { WeekDaySelector } from '../../../src/components/week-day-selector';
import type { SsrSuite } from '../ssr-harness';

export const weekDaySelectorSsr: SsrSuite = {
    component: 'WeekDaySelector',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <WeekDaySelector />,
            contains: ['eui-wds'],
        },
    ],
};
