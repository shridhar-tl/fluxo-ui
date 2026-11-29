import React from 'react';

import heatmapPropsJson from '../../../components/heatmap/Heatmap.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import BasicUsage from './BasicUsage';
import CalendarView from './CalendarView';
import ColorSchemes from './ColorSchemes';
import Diverging from './Diverging';
import EdgeCases from './EdgeCases';
import Interactive from './Interactive';
import Playground from './Playground';
import ScalesAndSteps from './ScalesAndSteps';
import Summaries from './Summaries';

const { heatmapProps, calendarHeatmapProps } = heatmapPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Matrix heatmap' },
    { id: 'calendar', title: 'Calendar', description: 'Daily contributions' },
    { id: 'playground', title: 'Playground', description: 'Every style option' },
    { id: 'schemes', title: 'Color Schemes', description: 'Built-in and custom' },
    { id: 'scales', title: 'Scales & Steps', description: 'Linear, log, quantile' },
    { id: 'diverging', title: 'Diverging', description: 'Correlation matrix' },
    { id: 'summaries', title: 'Summaries', description: 'Totals and axis titles' },
    { id: 'interactive', title: 'Interactive', description: 'Selection and events' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Empty, loading, invalid' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Heatmap Props', description: 'Matrix API' },
    { id: 'calendar-props', title: 'CalendarHeatmap Props', description: 'Calendar API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'calendar', title: 'Calendar Heatmap', content: <CalendarView /> },
    { id: 'playground', title: 'Styles Playground', content: <Playground /> },
    { id: 'schemes', title: 'Color Schemes', content: <ColorSchemes /> },
    { id: 'scales', title: 'Scales, Steps & Thresholds', content: <ScalesAndSteps /> },
    { id: 'diverging', title: 'Diverging Data', content: <Diverging /> },
    { id: 'summaries', title: 'Summaries & Axis Titles', content: <Summaries /> },
    { id: 'interactive', title: 'Selection, Events & Keyboard', content: <Interactive /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { Heatmap, CalendarHeatmap } from 'fluxo-ui/charts';
import type { HeatmapProps, CalendarHeatmapProps, HeatmapCellInfo } from 'fluxo-ui/charts';`;

const HeatmapPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Heatmap
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Color-coded grids for matrices and calendars. Twelve color schemes, linear, square root, log and quantile scales, discrete steps
                and thresholds, fill and bubble cells, legends, summaries, selection, tooltips, and full keyboard and screen reader support.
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
                Heatmap Props
            </h2>
            <PropsTable props={heatmapProps} />
        </section>

        <section id="calendar-props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                CalendarHeatmap Props
            </h2>
            <PropsTable props={calendarHeatmapProps} />
        </section>
    </PageLayout>
);

export default HeatmapPage;
