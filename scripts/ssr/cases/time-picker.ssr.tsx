import { TimePicker } from '../../../src/components/time-picker';
import type { SsrSuite } from '../ssr-harness';

export const timePickerSsr: SsrSuite = {
    component: 'TimePicker',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <TimePicker value="09:30" />,
            contains: ['eui-time-picker'],
        },
    ],
};
