import { Card } from '../../../src/components/card';
import type { SsrSuite } from '../ssr-harness';

export const cardSsr: SsrSuite = {
    component: 'Card',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Card title="Card title">Card body</Card>,
            contains: ['eui-card'],
        },
    ],
};
