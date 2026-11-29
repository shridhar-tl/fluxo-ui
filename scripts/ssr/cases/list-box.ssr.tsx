import ListBox from '../../../src/components/ListBox';
import type { SsrSuite } from '../ssr-harness';

export const listBoxSsr: SsrSuite = {
    component: 'ListBox',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ListBox options={[{ id: 1, label: 'One', value: 1 }, { id: 2, label: 'Two', value: 2 }]} />,
            contains: ['eui-listbox'],
        },
    ],
};
