import { TreeTable } from '../../../src/components/tree-table';
import type { SsrSuite } from '../ssr-harness';

export const treeTableSsr: SsrSuite = {
    component: 'TreeTable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TreeTable data={[{ id: '1', name: 'src', children: [{ id: '2', name: 'index.ts' }] }]} columns={[{ key: 'name', field: 'name', title: 'Name' }]} />,
            contains: ['eui-tree-table'],
        },
    ],
};
