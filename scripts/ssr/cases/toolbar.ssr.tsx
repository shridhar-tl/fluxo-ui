import { Toolbar } from '../../../src/components/toolbar';
import type { SsrSuite } from '../ssr-harness';

export const toolbarSsr: SsrSuite = {
    component: 'Toolbar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Toolbar ariaLabel="Formatting" items={[{ id: 'bold', label: 'Bold' }, { id: 'sep', type: 'separator' }, { id: 'italic', label: 'Italic' }]} />,
            contains: ['eui-toolbar'],
        },
    ],
};
