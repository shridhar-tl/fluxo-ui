import { EmptyState } from '../../../src/components/empty-state';
import type { SsrSuite } from '../ssr-harness';

export const emptyStateSsr: SsrSuite = {
    component: 'EmptyState',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <EmptyState title="No results" description="Try another search" />,
            contains: ['eui-empty-state'],
        },
    ],
};
