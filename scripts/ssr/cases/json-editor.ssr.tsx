import { JsonEditor } from '../../../src/components/json-editor';
import type { SsrSuite } from '../ssr-harness';

export const jsonEditorSsr: SsrSuite = {
    component: 'JsonEditor',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <JsonEditor value={{ name: 'fluxo', tags: ['ui'] }} />,
            contains: ['eui-json-editor'],
        },
    ],
};
