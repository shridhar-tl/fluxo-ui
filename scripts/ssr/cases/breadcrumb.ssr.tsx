import { Breadcrumb } from '../../../src/components/Breadcrumb';
import type { SsrSuite } from '../ssr-harness';

export const breadcrumbSsr: SsrSuite = {
    component: 'Breadcrumb',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Docs', href: '/docs' }, { label: 'Breadcrumb' }]} />,
            contains: ['eui-breadcrumb'],
        },
    ],
};
