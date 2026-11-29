import { TabView, TabPage } from '../../../src/components/tab-view';
import type { SsrSuite } from '../ssr-harness';

export const tabViewSsr: SsrSuite = {
    component: 'TabView',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TabView><TabPage header="First">One</TabPage><TabPage header="Second">Two</TabPage></TabView>,
            contains: ['eui-tab-view'],
        },
    ],
};
