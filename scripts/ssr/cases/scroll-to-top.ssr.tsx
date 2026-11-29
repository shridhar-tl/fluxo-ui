import { ScrollToTop } from '../../../src/components/scroll-to-top';
import type { SsrSuite } from '../ssr-harness';

export const scrollToTopSsr: SsrSuite = {
    component: 'ScrollToTop',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ScrollToTop />,
            allowEmpty: true,
            contains: ['eui-scroll-to-top'],
        },
    ],
};
