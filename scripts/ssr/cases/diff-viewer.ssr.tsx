import { DiffViewer } from '../../../src/components/diff-viewer';
import type { SsrSuite } from '../ssr-harness';

export const diffViewerSsr: SsrSuite = {
    component: 'DiffViewer',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DiffViewer oldValue={'line one\nline two'} newValue={'line one\nline 2'} />,
            contains: ['eui-diff'],
        },
    ],
};
