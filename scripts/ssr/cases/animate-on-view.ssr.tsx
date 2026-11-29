import { AnimateOnView } from '../../../src/components/animate-on-view';
import type { SsrSuite } from '../ssr-harness';

export const animateOnViewSsr: SsrSuite = {
    component: 'AnimateOnView',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <AnimateOnView><p>Visible content</p></AnimateOnView>,
            contains: ['eui-animate-on-view'],
        },
    ],
};
