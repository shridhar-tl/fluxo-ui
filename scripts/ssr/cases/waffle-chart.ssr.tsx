import { WaffleChart } from '../../../src/components/waffle-chart';
import type { SsrSuite } from '../ssr-harness';

export const waffleChartSsr: SsrSuite = {
    component: 'WaffleChart',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <WaffleChart data={[{ id: 'a', label: 'Done', value: 60 }, { id: 'b', label: 'Left', value: 40 }]} />,
            contains: ['eui-waffle'],
        },
    ],
};
