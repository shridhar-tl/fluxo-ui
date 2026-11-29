import { QrScanner } from '../../../src/components/qr-scanner';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const qrScannerSsr: SsrSuite = {
    component: 'QrScanner',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <QrScanner onScan={noop} />,
            contains: ['eui-qr-scanner'],
        },
    ],
};
