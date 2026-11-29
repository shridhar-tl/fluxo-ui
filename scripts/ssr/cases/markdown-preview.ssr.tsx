import { MarkdownPreview } from '../../../src/components/markdown';
import type { SsrSuite } from '../ssr-harness';

export const markdownPreviewSsr: SsrSuite = {
    component: 'MarkdownPreview',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MarkdownPreview value="# Title" />,
            contains: ['eui-md-preview'],
        },
    ],
};
