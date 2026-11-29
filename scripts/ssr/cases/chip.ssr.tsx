import { Chip } from '../../../src/components/chip';
import type { SsrSuite } from '../ssr-harness';

export const chipSsr: SsrSuite = {
    component: 'Chip',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Chip label="Design" />,
            contains: ['eui-chip'],
        },
    ],
};
