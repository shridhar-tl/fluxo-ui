import { Picker } from '../../../src/components/picker';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const pickerSsr: SsrSuite = {
    component: 'Picker',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Picker columns={[{ key: 'size', options: [{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }] }]} value={['m']} onChange={noop} />,
            contains: ['eui-picker'],
        },
    ],
};
