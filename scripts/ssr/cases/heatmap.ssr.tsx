import { Heatmap } from '../../../src/components/heatmap';
import type { SsrSuite } from '../ssr-harness';

export const heatmapSsr: SsrSuite = {
    component: 'Heatmap',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Heatmap data={[[1, 2, 3], [4, 5, 6]]} xLabels={['Mon', 'Tue', 'Wed']} yLabels={['AM', 'PM']} />,
            contains: ['eui-heatmap'],
        },
    ],
};
