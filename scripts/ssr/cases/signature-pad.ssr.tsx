import { SignaturePad } from '../../../src/components/signature-pad';
import type { SsrSuite } from '../ssr-harness';

export const signaturePadSsr: SsrSuite = {
    component: 'SignaturePad',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SignaturePad />,
            contains: ['eui-sig'],
        },
    ],
};
