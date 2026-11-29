import { MenuNav } from '../../../src/components/menu-nav';
import type { SsrSuite } from '../ssr-harness';

export const menuNavSsr: SsrSuite = {
    component: 'MenuNav',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MenuNav items={[{ id: 'home', label: 'Home' }, { id: 'settings', label: 'Settings', children: [{ id: 'profile', label: 'Profile' }] }]} />,
            contains: ['eui-menu-nav'],
        },
    ],
};
