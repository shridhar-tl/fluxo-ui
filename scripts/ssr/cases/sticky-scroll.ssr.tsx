import { StickyScroll } from '../../../src/components/sticky-scroll';
import type { SsrSuite } from '../ssr-harness';

export const stickyScrollSsr: SsrSuite = {
    component: 'StickyScroll',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <StickyScroll><p>Sticky content</p></StickyScroll>,
            contains: ['eui-sticky-scroll'],
        },
    ],
};
