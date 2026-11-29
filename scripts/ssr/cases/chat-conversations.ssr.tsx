import { ChatConversations } from '../../../src/components/chat';
import type { SsrSuite } from '../ssr-harness';

export const chatConversationsSsr: SsrSuite = {
    component: 'ChatConversations',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ChatConversations conversations={[{ id: 'c1', title: 'Support', lastMessage: 'Hello', unreadCount: 2 }, { id: 'c2', title: 'Sales', lastMessage: 'Quote sent' }]} />,
            contains: ['eui-chat-conversations'],
        },
    ],
};
