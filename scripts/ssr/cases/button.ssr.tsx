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
        {
            name: 'renders the tonal layout without the solid shadow',
            render: () => <Button label="Save" layout="tonal" variant="primary" />,
            contains: ['eui-button-tonal', 'eui-button-variant-primary'],
            notContains: ['eui-button-shadow'],
        },
    ],
};
