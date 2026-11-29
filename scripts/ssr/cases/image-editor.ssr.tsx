import { ImageEditor } from '../../../src/components/image-editor';
import type { SsrSuite } from '../ssr-harness';

export const imageEditorSsr: SsrSuite = {
    component: 'ImageEditor',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ImageEditor src="/photo.png" />,
            contains: ['eui-image-editor'],
        },
    ],
};
