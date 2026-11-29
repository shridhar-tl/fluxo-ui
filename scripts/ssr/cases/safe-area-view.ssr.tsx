import { SafeAreaView } from '../../../src/components/safe-area-view';
import type { SsrSuite } from '../ssr-harness';

export const safeAreaViewSsr: SsrSuite = {
    component: 'SafeAreaView',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SafeAreaView>Content</SafeAreaView>,
            contains: ['eui-safe-area-view'],
        },
    ],
};
