import { ToggleButton } from '../../../src/components/ToggleButton';
import type { SsrSuite } from '../ssr-harness';

export const toggleButtonSsr: SsrSuite = {
    component: 'ToggleButton',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ToggleButton label="Bold" />,
            contains: ['eui-toggle-button-wrap'],
        },
    ],
};
