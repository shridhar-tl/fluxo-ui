import { Stepper } from '../../../src/components/Stepper';
import type { SsrSuite } from '../ssr-harness';

export const stepperSsr: SsrSuite = {
    component: 'Stepper',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Stepper steps={[{ label: 'Account' }, { label: 'Profile' }, { label: 'Done' }]} activeStep={1} />,
            contains: ['eui-stepper'],
        },
    ],
};
