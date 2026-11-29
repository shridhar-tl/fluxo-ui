import { Alert } from '../../../src/components/alert';
import type { SsrSuite } from '../ssr-harness';

export const alertSsr: SsrSuite = {
    component: 'Alert',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Alert>Saved</Alert>,
            contains: ['eui-alert'],
        },
    ],
};
