import { CollapsiblePanel } from '../../../src/components/collapsible-panel';
import type { SsrSuite } from '../ssr-harness';

export const collapsiblePanelSsr: SsrSuite = {
    component: 'CollapsiblePanel',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CollapsiblePanel title="Details">Panel body</CollapsiblePanel>,
            contains: ['eui-collapsible-panel'],
        },
    ],
};
