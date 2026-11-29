import { FloatingLabelInput } from '../../../src/components/floating-label-input';
import type { SsrSuite } from '../ssr-harness';

export const floatingLabelInputSsr: SsrSuite = {
    component: 'FloatingLabelInput',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FloatingLabelInput label="Email" />,
            contains: ['eui-floating-label-input'],
        },
    ],
};
