import { Button } from '../../../src/components/Button';
import type { SsrSuite } from '../ssr-harness';

export const buttonSsr: SsrSuite = {
    component: 'Button',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Button label="Save" />,
            contains: ['eui-button'],
        },
    ],
};
