import { ReportBuilder } from '../../../src/components/report-builder';
import type { SsrSuite } from '../ssr-harness';

export const reportBuilderSsr: SsrSuite = {
    component: 'ReportBuilder',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ReportBuilder />,
            contains: ['eui-report-builder'],
        },
    ],
};
