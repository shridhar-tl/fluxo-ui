import { Resizable } from '../../../src/components/resizable';
import type { SsrSuite } from '../ssr-harness';

export const resizableSsr: SsrSuite = {
    component: 'Resizable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Resizable><div>Resize me</div></Resizable>,
            contains: ['eui-resizable'],
        },
    ],
};
