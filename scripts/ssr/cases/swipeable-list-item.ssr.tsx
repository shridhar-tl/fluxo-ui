import { SwipeableListItem } from '../../../src/components/swipeable-list-item';
import type { SsrSuite } from '../ssr-harness';

export const swipeableListItemSsr: SsrSuite = {
    component: 'SwipeableListItem',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <SwipeableListItem>Swipe me</SwipeableListItem>,
            contains: ['eui-swipeable-list-item'],
        },
    ],
};
