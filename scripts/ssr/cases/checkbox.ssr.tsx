import { Checkbox } from '../../../src/components/Checkbox';
import type { SsrSuite } from '../ssr-harness';

export const checkboxSsr: SsrSuite = {
    component: 'Checkbox',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Checkbox label="Accept terms" />,
        },
    ],
};
