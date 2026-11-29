import { PullToRefresh } from '../../../src/components/pull-to-refresh';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const pullToRefreshSsr: SsrSuite = {
    component: 'PullToRefresh',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PullToRefresh onRefresh={noop}><ul><li>Row</li></ul></PullToRefresh>,
            contains: ['eui-pull-to-refresh'],
        },
    ],
};
