import { TagGroup, Tag } from '../../../src/components/tag';
import type { SsrSuite } from '../ssr-harness';

export const tagGroupSsr: SsrSuite = {
    component: 'TagGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TagGroup><Tag>One</Tag><Tag>Two</Tag></TagGroup>,
            contains: ['eui-tag-group'],
        },
    ],
};
