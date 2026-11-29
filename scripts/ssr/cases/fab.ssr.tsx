import { PlusIcon } from '../../../src/assets/icons';
import { Fab } from '../../../src/components/Fab';
import type { SsrSuite } from '../ssr-harness';

export const fabSsr: SsrSuite = {
    component: 'Fab',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Fab icon={PlusIcon} label="Create" />,
            contains: ['eui-fab'],
        },
    ],
};
