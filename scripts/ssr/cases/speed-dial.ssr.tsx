import { EditIcon, PlusIcon } from '../../../src/assets/icons';
import { SpeedDial } from '../../../src/components/SpeedDial';
import type { SsrSuite } from '../ssr-harness';

export const speedDialSsr: SsrSuite = {
    component: 'SpeedDial',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SpeedDial items={[{ icon: EditIcon, label: 'Edit' }, { icon: PlusIcon, label: 'Add' }]} />,
            contains: ['eui-speed-dial'],
        },
    ],
};
