import { Avatar } from '../../../src/components/avatar';
import type { SsrSuite } from '../ssr-harness';

export const avatarSsr: SsrSuite = {
    component: 'Avatar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Avatar name="Ada Lovelace" />,
            contains: ['eui-avatar'],
        },
    ],
};
