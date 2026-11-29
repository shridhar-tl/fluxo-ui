import { CollapsiblePanelGroup, CollapsiblePanel } from '../../../src/components/collapsible-panel';
import type { SsrSuite } from '../ssr-harness';

export const collapsiblePanelGroupSsr: SsrSuite = {
    component: 'CollapsiblePanelGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CollapsiblePanelGroup><CollapsiblePanel title="One">First</CollapsiblePanel><CollapsiblePanel title="Two">Second</CollapsiblePanel></CollapsiblePanelGroup>,
            contains: ['eui-cp-group'],
        },
    ],
};
