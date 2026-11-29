import { QRCode } from '../../../src/components/qr-code';
import type { SsrSuite } from '../ssr-harness';

export const qRCodeSsr: SsrSuite = {
    component: 'QRCode',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <QRCode value="https://example.com" />,
            contains: ['eui-qr-code'],
        },
    ],
};
