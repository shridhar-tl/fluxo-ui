import { Drawer } from '../../../src/components/drawer';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const drawerSsr: SsrSuite = {
    component: 'Drawer',
    cases: [
        {
            name: 'renders nothing while closed',
            render: () => <Drawer open={false} onClose={noop}>Drawer body</Drawer>,
            allowEmpty: true,
        },
        {
            name: 'renders the open drawer without a DOM',
            render: () => <Drawer open onClose={noop} title="Filters">Drawer body</Drawer>,
            allowEmpty: true,
        },
    ],
};
