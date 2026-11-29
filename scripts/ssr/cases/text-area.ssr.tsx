import { TextArea } from '../../../src/components/TextArea';
import type { SsrSuite } from '../ssr-harness';

export const textAreaSsr: SsrSuite = {
    component: 'TextArea',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TextArea placeholder="Notes" />,
            contains: ['eui-textarea-wrap'],
        },
    ],
};
