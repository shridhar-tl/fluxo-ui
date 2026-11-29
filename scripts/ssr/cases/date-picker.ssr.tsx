import { DatePicker } from '../../../src/components/date-picker';
import type { SsrSuite } from '../ssr-harness';

const fixedDate = new Date(2026, 0, 15, 9, 0, 0);

export const datePickerSsr: SsrSuite = {
    component: 'DatePicker',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DatePicker value={fixedDate} locale="en-US" />,
            contains: ['eui-date-picker'],
        },
    ],
};
