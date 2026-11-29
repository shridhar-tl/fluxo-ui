import { KanbanBoard } from '../../../src/components/kanban-board';
import type { SsrSuite } from '../ssr-harness';

export const kanbanBoardSsr: SsrSuite = {
    component: 'KanbanBoard',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <KanbanBoard columns={[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done' }]} cards={[{ id: 'c1', title: 'Write docs', columnId: 'todo', order: 0 }, { id: 'c2', title: 'Ship', columnId: 'done', order: 0 }]} />,
            contains: ['eui-kanban-board'],
        },
    ],
};
