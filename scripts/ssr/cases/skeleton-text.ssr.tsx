import { SkeletonText } from '../../../src/components/shimmer';
import type { SsrSuite } from '../ssr-harness';

export const skeletonTextSsr: SsrSuite = {
    component: 'SkeletonText',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SkeletonText />,
            contains: ['eui-shimmer'],
        },
    ],
};
