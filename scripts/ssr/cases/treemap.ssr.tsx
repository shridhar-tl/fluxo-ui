import { Treemap } from '../../../src/components/treemap';
import type { SsrSuite } from '../ssr-harness';

export const treemapSsr: SsrSuite = {
    component: 'Treemap',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Treemap ariaLabel="Disk usage" width={480} height={300} data={[{ label: 'Photos', value: 40 }, { label: 'Music', value: 25 }, { label: 'Docs', value: 10 }]} />,
            contains: ['eui-treemap'],
        },
    ],
};
