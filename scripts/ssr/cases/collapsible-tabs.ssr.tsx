import { CollapsibleTabs } from '../../../src/components/collapsible-panel';
import type { SsrSuite } from '../ssr-harness';

export const collapsibleTabsSsr: SsrSuite = {
    component: 'CollapsibleTabs',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CollapsibleTabs tabs={[{ id: 't1', label: 'Files', isOpen: true, render: () => <div>Files</div> }, { id: 't2', label: 'Search', render: () => <div>Search</div> }]} />,
            contains: ['eui-collapsible-tabs'],
        },
    ],
};
