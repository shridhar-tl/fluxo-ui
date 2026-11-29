import { TextInput } from '../../../src/components/TextInput';
import type { SsrSuite } from '../ssr-harness';

export const textInputSsr: SsrSuite = {
    component: 'TextInput',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TextInput placeholder="Name" />,
        },
    ],
};
