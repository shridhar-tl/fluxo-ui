import { Modal } from '../../../src/components/Modal';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const modalSsr: SsrSuite = {
    component: 'Modal',
    cases: [
        {
            name: 'renders nothing while closed',
            render: () => <Modal isOpen={false} onClose={noop}>Body</Modal>,
            allowEmpty: true,
        },
        {
            name: 'renders the open modal without a DOM',
            render: () => <Modal isOpen onClose={noop} title="Confirm">Body</Modal>,
            allowEmpty: true,
        },
    ],
};
