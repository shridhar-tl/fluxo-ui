import { AppShellToggle } from '../../../src/components/app-shell';
import type { SsrSuite } from '../ssr-harness';

export const appShellToggleSsr: SsrSuite = {
    component: 'AppShellToggle',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <AppShellToggle />,
            allowEmpty: true,
            contains: ['eui-app-shell-toggle'],
        },
    ],
};
