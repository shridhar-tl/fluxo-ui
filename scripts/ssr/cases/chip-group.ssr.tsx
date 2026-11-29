import { ChipGroup, Chip } from '../../../src/components/chip';
import type { SsrSuite } from '../ssr-harness';

export const chipGroupSsr: SsrSuite = {
    component: 'ChipGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ChipGroup defaultValue="a"><Chip value="a" label="Alpha" /><Chip value="b" label="Beta" /></ChipGroup>,
            contains: ['eui-chip-group'],
        },
    ],
};
