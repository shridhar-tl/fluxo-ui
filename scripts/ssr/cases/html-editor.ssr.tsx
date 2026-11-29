import { HtmlEditor } from '../../../src/components/html-editor';
import type { SsrSuite } from '../ssr-harness';

export const htmlEditorSsr: SsrSuite = {
    component: 'HtmlEditor',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <HtmlEditor value="<p>Hello</p>" />,
            contains: ['eui-editor-shell'],
        },
    ],
};
