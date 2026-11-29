import { Rating } from '../../../src/components/rating';
import type { SsrSuite } from '../ssr-harness';

export const ratingSsr: SsrSuite = {
    component: 'Rating',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Rating value={3} />,
            contains: ['eui-rating'],
        },
    ],
};
