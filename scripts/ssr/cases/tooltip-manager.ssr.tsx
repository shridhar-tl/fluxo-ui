import TooltipManager from '../../../src/components/tooltip/TooltipManager';
import type { SsrSuite } from '../ssr-harness';

export const tooltipManagerSsr: SsrSuite = {
    component: 'TooltipManager',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TooltipManager />,
            allowEmpty: true,
        },
    ],
};
