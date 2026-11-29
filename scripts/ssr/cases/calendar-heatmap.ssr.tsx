import { CalendarHeatmap } from '../../../src/components/heatmap';
import type { SsrSuite } from '../ssr-harness';

export const calendarHeatmapSsr: SsrSuite = {
    component: 'CalendarHeatmap',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CalendarHeatmap startDate="2026-01-01" endDate="2026-03-31" data={[{ date: '2026-01-05', value: 3 }, { date: '2026-02-10', value: 7 }]} />,
            contains: ['eui-heatmap'],
        },
    ],
};
