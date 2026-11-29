import { TreeView } from '../../../src/components/tree-view';
import type { SsrSuite } from '../ssr-harness';

export const treeViewSsr: SsrSuite = {
    component: 'TreeView',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TreeView nodes={[{ id: '1', label: 'src', children: [{ id: '2', label: 'index.ts' }] }]} />,
            contains: ['eui-tree-view'],
        },
    ],
};
