import { HtmlPreview } from '../../../src/components/html-editor';
import type { SsrSuite } from '../ssr-harness';

export const htmlPreviewSsr: SsrSuite = {
    component: 'HtmlPreview',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <HtmlPreview value="<p>Hello</p>" />,
            contains: ['eui-html-preview'],
        },
    ],
};
