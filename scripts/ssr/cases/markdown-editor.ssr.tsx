import { MarkdownEditor } from '../../../src/components/markdown';
import type { SsrSuite } from '../ssr-harness';

export const markdownEditorSsr: SsrSuite = {
    component: 'MarkdownEditor',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MarkdownEditor value="# Title" />,
            contains: ['eui-editor-shell'],
        },
    ],
};
