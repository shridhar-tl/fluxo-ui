import React from 'react';

import barChartPropsJson from '../../../components/bar-chart/BarChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import Annotations from './Annotations';
import BarStyling from './BarStyling';
import BasicUsage from './BasicUsage';
import CategoryReferences from './CategoryReferences';
import ComboCharts from './ComboCharts';
import CustomAxisLabels from './CustomAxisLabels';
import EdgeCases from './EdgeCases';
import Formatting from './Formatting';
import GroupedStacked from './GroupedStacked';
import HorizontalBars from './HorizontalBars';
import Interactive from './Interactive';
import LabelsAndAxes from './LabelsAndAxes';
import NegativeValues from './NegativeValues';
import Playground from './Playground';
import SizingAndExport from './SizingAndExport';
import StackGroups from './StackGroups';
import StateAndControl from './StateAndControl';

const { barChartProps, barChartBarInfo, barChartCategoryInfo, barChartCategoryLabelContext } = barChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Vertical bars' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'horizontal', title: 'Horizontal', description: 'Rows and benchmarks' },
    { id: 'grouped-stacked', title: 'Grouped & Stacked', description: 'Multiple series' },
    { id: 'stack-groups', title: 'Stack Groups', description: 'Plan vs actual' },
    { id: 'negative', title: 'Negative Values', description: 'Zero baseline' },
    { id: 'combo', title: 'Combo Charts', description: 'Lines and dual axes' },
    { id: 'bar-styling', title: 'Bar Styling', description: 'Shapes, fills, patterns' },
    { id: 'annotations', title: 'Annotations', description: 'Bands and label positions' },
    { id: 'category-markers', title: 'Category Markers', description: 'Histogram median and range' },
    { id: 'custom-axis-labels', title: 'Custom Axis Labels', description: 'Images and any content' },
    { id: 'labels-axes', title: 'Labels & Axes', description: 'Rotation, titles, tooltips' },
    { id: 'formatting', title: 'Formatting', description: 'Labels and tooltips' },
    { id: 'interactive', title: 'Interactive', description: 'Click and keyboard' },
    { id: 'state-control', title: 'State & Control', description: 'Loading and legend' },
    { id: 'sizing-export', title: 'Sizing & Export', description: 'Fill parent, PNG' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Unusual data' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'playground', title: 'Playground', content: <Playground /> },
    { id: 'horizontal', title: 'Horizontal Bars, Reference Lines & Bar Colors', content: <HorizontalBars /> },
    { id: 'grouped-stacked', title: 'Grouped vs Stacked', content: <GroupedStacked /> },
    { id: 'stack-groups', title: 'Stack Groups', content: <StackGroups /> },
    { id: 'negative', title: 'Negative Values', content: <NegativeValues /> },
    { id: 'combo', title: 'Combo Charts & Secondary Axis', content: <ComboCharts /> },
    { id: 'bar-styling', title: 'Bar Styling', content: <BarStyling /> },
    { id: 'annotations', title: 'Reference Bands, Label Positions & Minimal Charts', content: <Annotations /> },
    { id: 'category-markers', title: 'Category Reference Lines & Bands', content: <CategoryReferences /> },
    { id: 'custom-axis-labels', title: 'Images & Custom Category Labels', content: <CustomAxisLabels /> },
    { id: 'labels-axes', title: 'Crowded Labels, Axis Titles & Tooltip Modes', content: <LabelsAndAxes /> },
    { id: 'formatting', title: 'Formatting & Tooltips', content: <Formatting /> },
    { id: 'interactive', title: 'Click, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Category Clicks', content: <StateAndControl /> },
    { id: 'sizing-export', title: 'Fill the Parent Height & Export as Image', content: <SizingAndExport /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const BarChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Bar Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive vertical and horizontal bar charts with grouped, stacked, 100% stacked and grouped stacks, combo line series on a secondary
                axis, negative values, reference lines and bands, gradient and pattern fills, background tracks, pill-shaped bars, value labels in four
                positions, axis titles, auto-rotating labels, a toggleable legend in four positions, category and bar tooltips, a loading skeleton and
                full keyboard and screen reader support. Category labels can be images or any React content, and category-axis markers annotate histograms. No chart library required.
            </p>
        </div>

        {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-8">
                <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                    {section.title}
                </h2>
                {section.content}
            </section>
        ))}

        <section id="import" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Import
            </h2>
            <CodeBlock code={'import { BarChart } from \'fluxo-ui\';\nimport type { BarChartProps, BarChartBarInfo, BarChartCategoryInfo, BarChartSeries, BarChartDatum, BarChartCategoryLabelContext } from \'fluxo-ui\';'} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Props
            </h2>
            <PropsTable props={barChartProps} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                BarChartBarInfo
            </h3>
            <PropsTable props={barChartBarInfo} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                BarChartCategoryInfo
            </h3>
            <PropsTable props={barChartCategoryInfo} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                BarChartCategoryLabelContext
            </h3>
            <PropsTable props={barChartCategoryLabelContext} />
        </section>
    </PageLayout>
);

export default BarChartPage;
