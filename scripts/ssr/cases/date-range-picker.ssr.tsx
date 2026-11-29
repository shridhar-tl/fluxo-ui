import DateRangePicker from '../../../src/components/date-range';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const dateRangePickerSsr: SsrSuite = {
    component: 'DateRangePicker',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <DateRangePicker onChange={noop} />,
            contains: ['eui-date-range-picker'],
        },
    ],
};
