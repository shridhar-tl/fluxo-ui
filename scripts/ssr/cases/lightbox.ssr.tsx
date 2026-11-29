import { Lightbox } from '../../../src/components/lightbox';
import type { SsrSuite } from '../ssr-harness';

export const lightboxSsr: SsrSuite = {
    component: 'Lightbox',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Lightbox content={<img src="/full.png" alt="Full" />}><img src="/thumb.png" alt="Thumb" /></Lightbox>,
            contains: ['eui-lightbox-trigger'],
        },
    ],
};
