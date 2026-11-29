import { Sortable } from '../../../src/components/drag-drop';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const sortableSsr: SsrSuite = {
    component: 'Sortable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Sortable items={[{ id: 1, label: 'One' }, { id: 2, label: 'Two' }]} onChange={noop}>{(item: { id: number; label: string }) => <div>{item.label}</div>}</Sortable>,
            contains: ['eui-sortable'],
        },
    ],
};
