import { StepDots } from '../../../src/components/step-dots';
import type { SsrSuite } from '../ssr-harness';

export const stepDotsSsr: SsrSuite = {
    component: 'StepDots',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <StepDots count={4} activeIndex={1} />,
            contains: ['eui-step-dots'],
        },
    ],
};
