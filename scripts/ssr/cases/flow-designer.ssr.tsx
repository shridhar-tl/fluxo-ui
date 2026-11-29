import { FlowDesigner } from '../../../src/components/flow-designer';
import type { SsrSuite } from '../ssr-harness';

export const flowDesignerSsr: SsrSuite = {
    component: 'FlowDesigner',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <FlowDesigner nodeTypes={[{ type: 'start', label: 'Start' }, { type: 'task', label: 'Task' }]} defaultValue={{ nodes: [{ id: 'n1', type: 'start', position: { x: 0, y: 0 }, data: {} }], edges: [] }} />,
            contains: ['eui-flow-designer'],
        },
    ],
};
