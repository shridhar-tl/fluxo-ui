import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import type { FeatureItem } from '../../FeatureCard';
import { FeatureGrid } from '../../FeatureCard';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import { MOBILE_FEATURE_ICONS } from '../mobile-icons';
import _Pagination_props_json from './../../../components/pagination/Pagination.props.json';
import Appearances from './Appearances';
import BasicUsage from './BasicUsage';
import Customization from './Customization';
import ServerSide from './ServerSide';
import TableIntegration from './TableIntegration';
import Toolbar from './Toolbar';
import Variants from './Variants';

const { paginationProps } = _Pagination_props_json;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Numbered pages' },
    { id: 'variants', title: 'Variants', description: 'Pages, simple, compact, dots' },
    { id: 'appearances', title: 'Number Styles', description: 'Appearances, shapes, sizes' },
    { id: 'toolbar', title: 'Total & Page Size', description: 'Range, page size, page jump' },
    { id: 'server-side', title: 'Server-side Data', description: 'Load a page at a time' },
    { id: 'customization', title: 'Customization', description: 'Labels and custom rendering' },
    { id: 'table', title: 'Inside a Table', description: 'Table footer pagination' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API reference' },
    { id: 'features', title: 'Features', description: 'Feature summary' },
];

const features: FeatureItem[] = [
    { title: 'Four layouts', description: 'Numbered pages, a short "3 of 10" readout, an editable page number, or dots.', icon: MOBILE_FEATURE_ICONS.grid },
    { title: 'Six number styles', description: 'Outlined, filled, soft, ghost, underline and segmented, in rounded, circle or square shapes.', icon: MOBILE_FEATURE_ICONS.palette },
    { title: 'Page size and jump', description: 'Optional page size selector, "Go to" input and item range readout.', icon: MOBILE_FEATURE_ICONS.list },
    { title: 'Controlled or uncontrolled', description: 'Drive page and pageSize from state, or let the component keep its own.', icon: MOBILE_FEATURE_ICONS.layers },
    { title: 'Keyboard navigation', description: 'Arrow keys move one page and Home/End jump to the ends, with focus kept on a usable control.', icon: MOBILE_FEATURE_ICONS.keyboard },
    { title: 'Screen reader support', description: 'Navigation landmark, aria-current on the active page, labelled buttons and a live page announcement.', icon: MOBILE_FEATURE_ICONS.eye },
    { title: 'Responsive', description: 'Numbered pages collapse into a "3 / 10" readout and controls stack when the container is narrow.', icon: MOBILE_FEATURE_ICONS.devices },
    { title: 'Touch friendly', description: 'Buttons grow to 44×44px on touch screens; motion respects prefers-reduced-motion.', icon: MOBILE_FEATURE_ICONS.swipe },
    { title: 'Translatable', description: 'Every visible label and accessible name can be replaced through labels.', icon: MOBILE_FEATURE_ICONS.sparkles },
];

const importCode = `import { Pagination } from 'fluxo-ui';
import type { PaginationProps, PaginationVariant, PaginationAppearance, PaginationShape, PaginationSize } from 'fluxo-ui';`;

const PaginationPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>Pagination</h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Page navigation for lists, tables and search results, with numbered pages, page size selection, page jump and several visual styles.
            </p>
        </div>

        <section id="basic-usage" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Basic Usage</h2>
            <BasicUsage />
        </section>

        <section id="variants" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Variants</h2>
            <Variants />
        </section>

        <section id="appearances" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Number Styles</h2>
            <Appearances />
        </section>

        <section id="toolbar" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Total & Page Size</h2>
            <Toolbar />
        </section>

        <section id="server-side" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Server-side Data</h2>
            <ServerSide />
        </section>

        <section id="customization" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Customization</h2>
            <Customization />
        </section>

        <section id="table" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Inside a Table</h2>
            <TableIntegration />
        </section>

        <section id="import" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Import</h2>
            <CodeBlock code={importCode} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Props</h2>
            <PropsTable props={paginationProps} />
        </section>

        <section id="features" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-6" style={headingStyle}>Features</h2>
            <FeatureGrid features={features} />
        </section>
    </PageLayout>
);

export default PaginationPage;
