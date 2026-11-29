import { FieldLabel } from '../../../src/components/FieldLabel';
import type { SsrSuite } from '../ssr-harness';

export const fieldLabelSsr: SsrSuite = {
    component: 'FieldLabel',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FieldLabel label="Email"><input /></FieldLabel>,
            contains: ['eui-field-label-wrap'],
        },
    ],
};
