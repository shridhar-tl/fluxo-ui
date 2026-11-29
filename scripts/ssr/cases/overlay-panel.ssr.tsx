import { OverlayPanel } from '../../../src/components/overlay-panel';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const overlayPanelSsr: SsrSuite = {
    component: 'OverlayPanel',
    cases: [
        {
            name: 'renders the open panel without a DOM',
            render: () => <OverlayPanel isOpen target={null} onClose={noop}>Panel</OverlayPanel>,
            allowEmpty: true,
        },
    ],
};
