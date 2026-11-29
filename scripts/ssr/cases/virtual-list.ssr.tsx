import { VirtualList } from '../../../src/components/virtual-list';
import type { SsrSuite } from '../ssr-harness';

export const virtualListSsr: SsrSuite = {
    component: 'VirtualList',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <VirtualList items={['One', 'Two', 'Three']} itemHeight={32} height={200} renderItem={(item: string) => <div>{item}</div>} />,
            contains: ['eui-virtual-list'],
        },
    ],
};
