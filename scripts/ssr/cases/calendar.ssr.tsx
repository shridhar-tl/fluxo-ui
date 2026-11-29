import { Calendar } from '../../../src/components/calendar';
import type { SsrSuite } from '../ssr-harness';

const fixedDate = new Date(2026, 0, 15, 9, 0, 0);

export const calendarSsr: SsrSuite = {
    component: 'Calendar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Calendar initialDate={fixedDate} entries={[{ id: 'e1', title: 'Standup', start: fixedDate, end: new Date(2026, 0, 15, 10, 30) }]} />,
            contains: ['eui-calendar'],
        },
    ],
};
