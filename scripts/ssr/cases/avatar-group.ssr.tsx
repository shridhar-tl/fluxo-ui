import { AvatarGroup } from '../../../src/components/avatar';
import type { SsrSuite } from '../ssr-harness';

export const avatarGroupSsr: SsrSuite = {
    component: 'AvatarGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <AvatarGroup items={[{ name: 'Ada Lovelace' }, { name: 'Alan Turing' }, { name: 'Grace Hopper' }]} max={2} />,
            contains: ['eui-avatar-group'],
        },
    ],
};
