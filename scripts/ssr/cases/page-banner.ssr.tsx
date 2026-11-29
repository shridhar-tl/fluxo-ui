import { PageBanner } from '../../../src/components/page-banner';
import type { SsrSuite } from '../ssr-harness';

export const pageBannerSsr: SsrSuite = {
    component: 'PageBanner',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PageBanner message="Scheduled maintenance tonight" />,
            contains: ['eui-page-banner'],
        },
    ],
};
