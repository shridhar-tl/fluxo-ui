import { ChatWindow } from '../../../src/components/chat';
import type { SsrSuite } from '../ssr-harness';

export const chatWindowSsr: SsrSuite = {
    component: 'ChatWindow',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ChatWindow messages={[{ id: 'm1', role: 'user', content: 'Hi' }, { id: 'm2', role: 'assistant', content: 'Hello, how can I help?' }]} />,
            contains: ['eui-chat-container'],
        },
    ],
};
