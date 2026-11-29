import { ActionSheet } from '../../../src/components/action-sheet';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const actionSheetSsr: SsrSuite = {
    component: 'ActionSheet',
    cases: [
        {
            name: 'renders nothing while closed',
            render: () => <ActionSheet open={false} onClose={noop} actions={[{ key: 'share', label: 'Share' }]} />,
            allowEmpty: true,
        },
        {
            name: 'renders the open sheet',
            render: () => <ActionSheet open onClose={noop} title="Actions" actions={[{ key: 'share', label: 'Share' }, { key: 'delete', label: 'Delete', destructive: true }]} />,
            allowEmpty: true,
        },
    ],
};
