import { StarIcon, SearchIcon } from '../../../src/assets/icons';
import { Dock } from '../../../src/components/dock';
import type { SsrSuite } from '../ssr-harness';

export const dockSsr: SsrSuite = {
    component: 'Dock',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Dock items={[{ id: 'home', icon: <StarIcon />, label: 'Home' }, { id: 'search', icon: <SearchIcon />, label: 'Search' }]} />,
            contains: ['eui-dock'],
        },
    ],
};
