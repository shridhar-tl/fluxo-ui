import { Splitter, SplitterPanel } from '../../../src/components/splitter';
import type { SsrSuite } from '../ssr-harness';

export const splitterSsr: SsrSuite = {
    component: 'Splitter',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Splitter><SplitterPanel>Left</SplitterPanel><SplitterPanel>Right</SplitterPanel></Splitter>,
            contains: ['eui-splitter'],
        },
    ],
};
