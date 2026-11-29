import { ConfirmPopoverManager } from '../../../src/components/confirm-popover';
import type { SsrSuite } from '../ssr-harness';

export const confirmPopoverManagerSsr: SsrSuite = {
    component: 'ConfirmPopoverManager',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ConfirmPopoverManager />,
            allowEmpty: true,
        },
    ],
};
