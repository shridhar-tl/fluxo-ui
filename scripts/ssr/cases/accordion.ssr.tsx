import { Accordion } from '../../../src/components/accordion';
import type { SsrSuite } from '../ssr-harness';

export const accordionSsr: SsrSuite = {
    component: 'Accordion',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Accordion items={[{ id: 'a', title: 'Shipping', content: 'Ships in 2 days' }, { id: 'b', title: 'Returns', content: '30 day returns' }]} defaultOpen={['a']} />,
            contains: ['eui-accordion'],
        },
    ],
};
