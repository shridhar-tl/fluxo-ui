import { InfiniteScroll } from '../../../src/components/InfiniteScroll';
import type { SsrSuite } from '../ssr-harness';

const asyncNoop = async () => undefined;

export const infiniteScrollSsr: SsrSuite = {
    component: 'InfiniteScroll',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <InfiniteScroll loadMore={asyncNoop} hasMore><ul><li>Row</li></ul></InfiniteScroll>,
            contains: ['eui-infinite-scroll'],
        },
    ],
};
