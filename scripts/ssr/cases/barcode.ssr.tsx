import { Barcode } from '../../../src/components/barcode';
import type { SsrSuite } from '../ssr-harness';

export const barcodeSsr: SsrSuite = {
    component: 'Barcode',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Barcode value="FLUXO-12345" format="CODE128" />,
            contains: ['eui-barcode'],
        },
    ],
};
