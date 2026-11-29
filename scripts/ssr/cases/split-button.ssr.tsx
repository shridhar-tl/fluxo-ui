import { SplitButton } from '../../../src/components/split-button';
import type { SsrSuite } from '../ssr-harness';

export const splitButtonSsr: SsrSuite = {
    component: 'SplitButton',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SplitButton label="Save" items={[{ label: 'Save as draft' }, { label: 'Save and close' }]} />,
            contains: ['eui-split-button'],
        },
    ],
};
