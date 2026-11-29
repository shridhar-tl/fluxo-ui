import StepTour from '../../../src/components/tour/StepTour';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const stepTourSsr: SsrSuite = {
    component: 'StepTour',
    cases: [
        {
            name: 'renders the open tour without a DOM',
            render: () => <StepTour isOpen onClose={noop} steps={[{ selector: '#first', title: 'Welcome', content: 'Start here' }]} />,
            allowEmpty: true,
        },
    ],
};
