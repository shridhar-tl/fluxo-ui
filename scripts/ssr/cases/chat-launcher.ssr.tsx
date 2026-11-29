import { ChatLauncher } from '../../../src/components/chat';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const chatLauncherSsr: SsrSuite = {
    component: 'ChatLauncher',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <ChatLauncher onClick={noop} />,
            contains: ['eui-chat-launcher'],
        },
    ],
};
