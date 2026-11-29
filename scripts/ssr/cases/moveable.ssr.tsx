import { Moveable } from '../../../src/components/moveable';
import type { SsrSuite } from '../ssr-harness';

export const moveableSsr: SsrSuite = {
    component: 'Moveable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Moveable><div>Move me</div></Moveable>,
            contains: ['eui-moveable'],
        },
    ],
};
