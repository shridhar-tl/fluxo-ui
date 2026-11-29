import { ContextMenuManager } from '../../../src/components/context-menu';
import type { SsrSuite } from '../ssr-harness';

export const contextMenuManagerSsr: SsrSuite = {
    component: 'ContextMenuManager',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ContextMenuManager />,
            allowEmpty: true,
        },
    ],
};
