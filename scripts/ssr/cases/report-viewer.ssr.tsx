import { ReportViewer, createEmptyDefinition } from '../../../src/components/report-builder/report-viewer-index';
import type { SsrSuite } from '../ssr-harness';

export const reportViewerSsr: SsrSuite = {
    component: 'ReportViewer',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ReportViewer definition={createEmptyDefinition('Sales')} datasourcePlugins={[]} />,
            contains: ['eui-report-viewer'],
        },
    ],
};
