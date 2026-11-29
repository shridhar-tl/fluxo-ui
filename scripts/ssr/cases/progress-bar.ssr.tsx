import { ProgressBar } from '../../../src/components/ProgressBar';
import type { SsrSuite } from '../ssr-harness';

export const progressBarSsr: SsrSuite = {
    component: 'ProgressBar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ProgressBar value={60} />,
            contains: ['eui-progress-bar'],
        },
    ],
};
