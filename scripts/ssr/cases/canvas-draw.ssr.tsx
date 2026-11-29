import { CanvasDraw } from '../../../src/components/canvas-draw';
import type { SsrSuite } from '../ssr-harness';

export const canvasDrawSsr: SsrSuite = {
    component: 'CanvasDraw',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <CanvasDraw background={{ type: 'color', color: '#ffffff' }} />,
            contains: ['eui-canvas-draw'],
        },
    ],
};
