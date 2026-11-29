import { Popover } from '../../../src/components/Popover';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;
const listItems = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
];

export const popoverSsr: SsrSuite = {
    component: 'Popover',
    cases: [
        {
            name: 'renders the open popover without a DOM',
            render: () => <Popover isOpen onClose={noop} triggerElement={null} items={listItems} onSelect={noop} />,
            allowEmpty: true,
        },
    ],
};
