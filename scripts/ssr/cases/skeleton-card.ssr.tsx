import { SkeletonCard } from '../../../src/components/shimmer';
import type { SsrSuite } from '../ssr-harness';

export const skeletonCardSsr: SsrSuite = {
    component: 'SkeletonCard',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SkeletonCard />,
            contains: ['eui-skeleton-card'],
        },
    ],
};
