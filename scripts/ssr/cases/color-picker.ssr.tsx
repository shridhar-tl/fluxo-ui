import { ColorPicker } from '../../../src/components/color-picker';
import type { SsrSuite } from '../ssr-harness';

export const colorPickerSsr: SsrSuite = {
    component: 'ColorPicker',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ColorPicker value="#3366ff" />,
            contains: ['eui-color-picker'],
        },
    ],
};
