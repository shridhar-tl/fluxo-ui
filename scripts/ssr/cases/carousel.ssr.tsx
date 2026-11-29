import { Carousel } from '../../../src/components/carousel';
import type { SsrSuite } from '../ssr-harness';

export const carouselSsr: SsrSuite = {
    component: 'Carousel',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Carousel slides={[{ id: 's1', type: 'custom', content: <div>Slide one</div> }, { id: 's2', type: 'image', src: '/one.png', alt: 'One' }]} />,
            contains: ['eui-carousel'],
        },
    ],
};
