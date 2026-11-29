import { Pagination } from '../../../src/components/pagination';
import type { SsrSuite } from '../ssr-harness';

export const paginationSsr: SsrSuite = {
    component: 'Pagination',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Pagination totalItems={250} />,
            contains: ['eui-pagination'],
        },
    ],
};
