import React from 'react';

import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import _BundleReport_props_json from './../../../plugins/vite/bundle-report/BundleReport.props.json';
import CiSection from './CiSection';
import FaqSection from './FaqSection';
import LiveReportDemo from './LiveReportDemo';
import OverviewSection from './OverviewSection';
import ReadingSection from './ReadingSection';
import SetupSection from './SetupSection';
import ToggleSection from './ToggleSection';
import TreeShakingSection from './TreeShakingSection';

const { bundleReportOptions } = _BundleReport_props_json;

const sectionNavItems: SectionNavItem[] = [
    { id: 'overview', title: 'Overview', description: 'What the report shows' },
    { id: 'setup', title: 'Setup', description: 'Add the plugin to Vite' },
    { id: 'example', title: 'Example Report', description: 'The viewer on sample data' },
    { id: 'tree-shaking', title: 'Tree Shaking', description: 'See what you really ship' },
    { id: 'reading', title: 'Reading the Report', description: 'Tabs and size groups' },
    { id: 'toggle', title: 'On and Off', description: 'FLUXO_BUNDLE_REPORT in .env' },
    { id: 'ci', title: 'Checking in CI', description: 'Fail builds on findings' },
    { id: 'options', title: 'Options', description: 'bundleReport API reference' },
    { id: 'faq', title: 'FAQ', description: 'Quick answers' },
];

const BundleReportPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <OverviewSection />
        <SetupSection />
        <LiveReportDemo />
        <TreeShakingSection />
        <ReadingSection />
        <ToggleSection />
        <CiSection />
        <section id="options">
            <h2>Options</h2>
            <PropsTable props={bundleReportOptions} />
        </section>
        <FaqSection />
    </PageLayout>
);

export default BundleReportPage;
