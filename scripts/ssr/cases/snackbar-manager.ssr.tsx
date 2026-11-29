import { SnackbarManager } from '../../../src/components/snackbar';
import type { SsrSuite } from '../ssr-harness';

export const snackbarManagerSsr: SsrSuite = {
    component: 'SnackbarManager',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SnackbarManager />,
            allowEmpty: true,
        },
    ],
};
