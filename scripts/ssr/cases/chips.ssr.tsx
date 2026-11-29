import { Chips } from '../../../src/components/Chips';
import type { SsrSuite } from '../ssr-harness';

export const chipsSsr: SsrSuite = {
    component: 'Chips',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Chips value={['react', 'ssr']} />,
        },
    ],
};
