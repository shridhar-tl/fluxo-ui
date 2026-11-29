import React from 'react';

import waffleChartPropsJson from '../../../components/waffle-chart/WaffleChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import Animations from './Animations';
import BasicUsage from './BasicUsage';
import CustomCells from './CustomCells';
import EdgeCases from './EdgeCases';
import FillPatterns from './FillPatterns';
import Interactive from './Interactive';
import LegendToggling from './LegendToggling';
import Pictograms from './Pictograms';
import ProgressCards from './ProgressCards';
import ShapesVariants from './ShapesVariants';

const { waffleChartProps } = waffleChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Segments and single values' },
    { id: 'shapes', title: 'Shapes & Variants', description: 'Cell shapes and fills' },
    { id: 'custom-cells', title: 'Custom Cells', description: 'renderCell and strokes' },
    { id: 'fill-patterns', title: 'Fill Patterns', description: 'Direction, corner, snake' },
    { id: 'pictograms', title: 'Pictograms', description: 'Icons and unit mode' },
    { id: 'progress', title: 'Progress & KPI', description: 'Single measures' },
    { id: 'legend', title: 'Legend', description: 'Placement and toggling' },
    { id: 'interactive', title: 'Interactive', description: 'Tooltips and events' },
    { id: 'animations', title: 'Animations', description: 'Entry effects' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Unusual data' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'shapes', title: 'Shapes & Fill Styles', content: <ShapesVariants /> },
    { id: 'custom-cells', title: 'Custom Cells & Stroke Width', content: <CustomCells /> },
    { id: 'fill-patterns', title: 'Fill Direction & Patterns', content: <FillPatterns /> },
    { id: 'pictograms', title: 'Pictograms & Unit Mode', content: <Pictograms /> },
    { id: 'progress', title: 'Progress & KPI Cards', content: <ProgressCards /> },
    { id: 'legend', title: 'Legend Placement & Toggling', content: <LegendToggling /> },
    { id: 'interactive', title: 'Tooltips, Events & Keyboard', content: <Interactive /> },
    { id: 'animations', title: 'Entry Animations', content: <Animations /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const WaffleChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Waffle Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Grid-of-cells chart for part-to-whole comparisons, progress and pictograms. Square, rounded, circle, diamond, icon and custom cells; solid, soft
                and outline fills; any fill direction and start corner; unit mode with partly filled cells; a toggleable legend; tooltips; and full
                keyboard and screen reader support.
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
            <CodeBlock code={'import { WaffleChart } from \'fluxo-ui\';\nimport type { WaffleChartProps, WaffleSegment, WaffleSegmentInfo } from \'fluxo-ui\';'} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Props
            </h2>
            <PropsTable props={waffleChartProps} />
        </section>
    </PageLayout>
);

export default WaffleChartPage;
