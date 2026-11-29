import { ShimmerTable } from '../../../src/components/shimmer';
import type { SsrSuite } from '../ssr-harness';

export const shimmerTableSsr: SsrSuite = {
    component: 'ShimmerTable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ShimmerTable />,
            contains: ['eui-shimmer-table'],
        },
    ],
};
