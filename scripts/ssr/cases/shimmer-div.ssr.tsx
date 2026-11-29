import { ShimmerDiv } from '../../../src/components/shimmer';
import type { SsrSuite } from '../ssr-harness';

export const shimmerDivSsr: SsrSuite = {
    component: 'ShimmerDiv',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ShimmerDiv repeat={2} />,
            contains: ['eui-shimmer'],
        },
    ],
};
