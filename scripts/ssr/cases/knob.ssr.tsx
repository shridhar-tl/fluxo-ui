import { Knob } from '../../../src/components/knob';
import type { SsrSuite } from '../ssr-harness';

export const knobSsr: SsrSuite = {
    component: 'Knob',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Knob value={40} />,
            contains: ['eui-knob'],
        },
    ],
};
