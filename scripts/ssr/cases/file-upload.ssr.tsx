import { FileUpload } from '../../../src/components/file-upload';
import type { SsrSuite } from '../ssr-harness';

export const fileUploadSsr: SsrSuite = {
    component: 'FileUpload',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FileUpload />,
            contains: ['eui-file-upload'],
        },
    ],
};
