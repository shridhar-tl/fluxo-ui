import { DeferredView } from '../../../src/components/DeferredView';
import type { SsrSuite } from '../ssr-harness';

export const deferredViewSsr: SsrSuite = {
    component: 'DeferredView',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DeferredView>Deferred content</DeferredView>,
            allowEmpty: true,
            contains: ['eui-deferred-view'],
        },
    ],
};
