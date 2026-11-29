import React from 'react';

import scatterChartPropsJson from '../../../components/scatter-chart/ScatterChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import BasicUsage from './BasicUsage';
import BubbleCharts from './BubbleCharts';
import EdgeCases from './EdgeCases';
import Formatting from './Formatting';
import Interactive from './Interactive';
import LabelsAndLegend from './LabelsAndLegend';
import Playground from './Playground';
import ScalesAndReferences from './ScalesAndReferences';
import StateAndControl from './StateAndControl';
import TrendsAndLines from './TrendsAndLines';
import ZoomAndLargeData from './ZoomAndLargeData';

const { scatterChartProps, scatterChartSeries, scatterChartPoint, scatterChartReferenceLine, scatterChartReferenceBand, scatterChartViewport, scatterChartPointInfo } =
    scatterChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'A simple scatter' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'bubbles', title: 'Bubble Charts', description: 'Sized points' },
    { id: 'trends', title: 'Trends & Lines', description: 'Regression and paths' },
    { id: 'scales', title: 'Scales & References', description: 'Ranges and targets' },
    { id: 'labels', title: 'Labels & Legend', description: 'Markers and names' },
    { id: 'zoom', title: 'Zoom & Large Data', description: 'Thousands of points' },
    { id: 'interactive', title: 'Interactive', description: 'Click and keyboard' },
    { id: 'state-control', title: 'State & Control', description: 'Loading and live data' },
    { id: 'formatting', title: 'Formatting', description: 'Locale and tooltips' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Unusual data' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'playground', title: 'Playground', content: <Playground /> },
    { id: 'bubbles', title: 'Bubble Charts & Size Scales', content: <BubbleCharts /> },
    { id: 'trends', title: 'Trend Lines & Connected Points', content: <TrendsAndLines /> },
    { id: 'scales', title: 'Ranges, Log Scales & Reference Lines', content: <ScalesAndReferences /> },
    { id: 'labels', title: 'Markers, Point Labels & Legend', content: <LabelsAndLegend /> },
    { id: 'zoom', title: 'Zooming & Large Data Sets', content: <ZoomAndLargeData /> },
    { id: 'interactive', title: 'Click, Hover, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Live Data', content: <StateAndControl /> },
    { id: 'formatting', title: 'Locale, Formatting & Custom Tooltips', content: <Formatting /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { ScatterChart } from 'fluxo-ui/charts';
import type { ScatterChartProps, ScatterChartSeries, ScatterChartPoint, ScatterChartPointInfo, ScatterChartViewport } from 'fluxo-ui/charts';`;

const propTables: { title: string; props: Record<string, { type: string; default?: string; description: string }> }[] = [
    { title: 'ScatterChartSeries', props: scatterChartSeries },
    { title: 'ScatterChartPoint', props: scatterChartPoint },
    { title: 'ScatterChartReferenceLine', props: scatterChartReferenceLine },
    { title: 'ScatterChartReferenceBand', props: scatterChartReferenceBand },
    { title: 'ScatterChartViewport', props: scatterChartViewport },
    { title: 'ScatterChartPointInfo', props: scatterChartPointInfo },
];

const ScatterChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Scatter & Bubble Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive scatter and bubble charts with several series, five marker shapes, sized bubbles on an area or radius scale, linear and log axes,
                regression trend lines, connected points, point labels, reference lines and bands on both axes, box and wheel zooming, a toggleable legend
                with a size legend, smoothly animated updates, thousands of points, a loading placeholder, server rendering and full keyboard and screen
                reader support. No chart library required.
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
            <PropsTable props={scatterChartProps} />
            {propTables.map((table) => (
                <React.Fragment key={table.title}>
                    <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                        {table.title}
                    </h3>
                    <PropsTable props={table.props} />
                </React.Fragment>
            ))}
        </section>
    </PageLayout>
);

export default ScatterChartPage;
