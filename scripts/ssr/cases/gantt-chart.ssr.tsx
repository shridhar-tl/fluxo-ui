import { GanttChart } from '../../../src/components/gantt-chart';
import type { SsrSuite } from '../ssr-harness';

export const ganttChartSsr: SsrSuite = {
    component: 'GanttChart',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <GanttChart tasks={[{ id: 't1', name: 'Design', start: '2026-01-05', end: '2026-01-12', progress: 50 }, { id: 't2', name: 'Build', start: '2026-01-12', end: '2026-01-26' }]} />,
            contains: ['eui-gantt'],
        },
    ],
};
