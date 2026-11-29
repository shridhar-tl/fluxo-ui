import { FileKindIcon } from '../../../src/components/file-browser';
import type { SsrSuite } from '../ssr-harness';

export const fileKindIconSsr: SsrSuite = {
    component: 'FileKindIcon',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FileKindIcon kind="pdf" />,
        },
    ],
};
