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
        {
            name: 'renders the transparent surface with the overflow menu enabled',
            render: () => <TabView transparent scrollable variant="pills"><TabPage header="First">One</TabPage><TabPage header="Second">Two</TabPage></TabView>,
            contains: ['eui-tab-view-transparent', 'eui-tab-view-pills'],
        },
    ],
};
