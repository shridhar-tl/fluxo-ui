import { AppShell } from '../../../src/components/app-shell';
import type { SsrSuite } from '../ssr-harness';

export const appShellSsr: SsrSuite = {
    component: 'AppShell',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <AppShell header={<span>Header</span>} sidebar={<nav>Menu</nav>}>Main</AppShell>,
            contains: ['eui-app-shell'],
        },
    ],
};
