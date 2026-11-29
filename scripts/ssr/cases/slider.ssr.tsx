import { Slider } from '../../../src/components/slider';
import type { SsrSuite } from '../ssr-harness';

export const sliderSsr: SsrSuite = {
    component: 'Slider',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Slider value={30} />,
            contains: ['eui-slider'],
        },
    ],
};
