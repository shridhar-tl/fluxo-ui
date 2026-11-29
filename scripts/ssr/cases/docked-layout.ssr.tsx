import { SearchIcon } from '../../../src/assets/icons';
import { DockedLayout } from '../../../src/components/docked-layout';
import type { SsrSuite } from '../ssr-harness';

export const dockedLayoutSsr: SsrSuite = {
    component: 'DockedLayout',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DockedLayout panels={[{ id: 'p1', title: 'Explorer', icon: SearchIcon, children: <div>Explorer</div> }]}>Workspace</DockedLayout>,
            contains: ['eui-docked-layout'],
        },
    ],
};
