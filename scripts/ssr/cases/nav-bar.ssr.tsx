import { NavBar } from '../../../src/components/nav-bar';
import type { SsrSuite } from '../ssr-harness';

export const navBarSsr: SsrSuite = {
    component: 'NavBar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <NavBar title="Inbox" />,
            contains: ['eui-nav-bar'],
        },
    ],
};
