import { MobileTabBar } from '../../../src/components/mobile-tab-bar';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const mobileTabBarSsr: SsrSuite = {
    component: 'MobileTabBar',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <MobileTabBar items={[{ key: 'home', label: 'Home' }, { key: 'me', label: 'Me' }]} activeKey="home" onChange={noop} />,
            contains: ['eui-mobile-tab-bar'],
        },
    ],
};
