import { DragDropProvider, Draggable, Droppable } from '../../../src/components/drag-drop';
import type { SsrSuite } from '../ssr-harness';

export const dragDropProviderSsr: SsrSuite = {
    component: 'DragDropProvider',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DragDropProvider><Droppable containerId="list" index={0}>{() => <ul><Draggable containerId="list" index={0} item={{ id: 1 }}>{() => <li>Item</li>}</Draggable></ul>}</Droppable></DragDropProvider>,
        },
    ],
};
