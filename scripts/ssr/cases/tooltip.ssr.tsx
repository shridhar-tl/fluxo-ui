import { Tooltip } from '../../../src/components/tooltip/Tooltip';
import type { SsrSuite } from '../ssr-harness';

export const tooltipSsr: SsrSuite = {
    component: 'Tooltip',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Tooltip content="More info"><button type="button">Info</button></Tooltip>,
        },
    ],
};
