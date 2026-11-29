import { Tag } from '../../../src/components/tag';
import type { SsrSuite } from '../ssr-harness';

export const tagSsr: SsrSuite = {
    component: 'Tag',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Tag>Beta</Tag>,
            contains: ['eui-tag'],
        },
    ],
};
