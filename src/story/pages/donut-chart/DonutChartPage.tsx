import React from 'react';

import donutChartPropsJson from '../../../components/donut-chart/DonutChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import BasicUsage from './BasicUsage';
import CenterContent from './CenterContent';
import EdgeCases from './EdgeCases';
import Formatting from './Formatting';
import GroupingAndSorting from './GroupingAndSorting';
import Interactive from './Interactive';
import LabelsAndLegend from './LabelsAndLegend';
import NestedRings from './NestedRings';
import Playground from './Playground';
import ShapesAndAngles from './ShapesAndAngles';
import StateAndControl from './StateAndControl';

const { donutChartProps, donutChartDatum, donutChartSliceInfo } = donutChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'A simple donut' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'shapes', title: 'Shapes & Angles', description: 'Pie, semicircle, gauge' },
    { id: 'labels', title: 'Labels & Legend', description: 'Inside, outside, values' },
    { id: 'center', title: 'Center Content', description: 'Totals and custom' },
    { id: 'nested', title: 'Nested Rings', description: 'Two-level breakdown' },
    { id: 'grouping', title: 'Grouping & Sorting', description: 'Other slice' },
    { id: 'interactive', title: 'Interactive', description: 'Select and keyboard' },
    { id: 'state-control', title: 'State & Control', description: 'Loading and live data' },
    { id: 'formatting', title: 'Formatting', description: 'Locale and tooltips' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Unusual data' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'playground', title: 'Playground', content: <Playground /> },
    { id: 'shapes', title: 'Pie, Rounded Rings, Semicircles & Gauges', content: <ShapesAndAngles /> },
    { id: 'labels', title: 'Slice Labels & Legend', content: <LabelsAndLegend /> },
    { id: 'center', title: 'Center Content', content: <CenterContent /> },
    { id: 'nested', title: 'Nested Rings', content: <NestedRings /> },
    { id: 'grouping', title: 'Grouping Small Slices & Sorting', content: <GroupingAndSorting /> },
    { id: 'interactive', title: 'Selection, Click, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Live Data', content: <StateAndControl /> },
    { id: 'formatting', title: 'Locale, Formatting & Custom Tooltips', content: <Formatting /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { DonutChart } from 'fluxo-ui/charts';
import type { DonutChartProps, DonutChartDatum, DonutChartSliceInfo } from 'fluxo-ui/charts';`;

const DonutChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Donut Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive donut and pie charts with semicircles and gauges, padded and rounded slices, inside and collision-free outside labels with leader
                lines, a total or active-slice center, a nested ring for two-level breakdowns, grouping of small slices into Other, single and multiple
                selection with exploded slices, a toggleable legend, smooth animated updates, a loading placeholder, server rendering and full keyboard and
                screen reader support. No chart library required.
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
            <CodeBlock code={importCode} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Props
            </h2>
            <PropsTable props={donutChartProps} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                DonutChartDatum
            </h3>
            <PropsTable props={donutChartDatum} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                DonutChartSliceInfo
            </h3>
            <PropsTable props={donutChartSliceInfo} />
        </section>
    </PageLayout>
);

export default DonutChartPage;
