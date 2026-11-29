import { FileBrowser } from '../../../src/components/file-browser';
import type { SsrSuite } from '../ssr-harness';

export const fileBrowserSsr: SsrSuite = {
    component: 'FileBrowser',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FileBrowser items={[{ id: 'f1', name: 'report.pdf', size: 2048, modified: '2026-01-15T09:00:00Z' }, { id: 'f2', name: 'photo.png', size: 4096 }]} />,
            contains: ['eui-file-browser'],
        },
    ],
};
