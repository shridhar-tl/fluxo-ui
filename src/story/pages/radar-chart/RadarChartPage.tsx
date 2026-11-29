import React from 'react';

import radarChartPropsJson from '../../../components/radar-chart/RadarChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import BasicUsage from './BasicUsage';
import EdgeCases from './EdgeCases';
import Formatting from './Formatting';
import Interactive from './Interactive';
import LabelsAndLegend from './LabelsAndLegend';
import Playground from './Playground';
import ScalesAndRings from './ScalesAndRings';
import ShapesAndStyles from './ShapesAndStyles';
import StateAndControl from './StateAndControl';

const { radarChartProps, radarChartDatum, radarChartSeries, radarChartReferenceRing, radarChartPointInfo, radarChartAxisInfo } = radarChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'A simple radar' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'shapes', title: 'Shapes & Styles', description: 'Grids, curves, fills' },
    { id: 'scales', title: 'Scales & Rings', description: 'Ranges and targets' },
    { id: 'labels', title: 'Labels & Legend', description: 'Values and long labels' },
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
    { id: 'shapes', title: 'Grid Shapes, Curves & Series Styles', content: <ShapesAndStyles /> },
    { id: 'scales', title: 'Value Ranges, Per-Axis Scales & Reference Rings', content: <ScalesAndRings /> },
    { id: 'labels', title: 'Value Labels, Axis Labels & Legend', content: <LabelsAndLegend /> },
    { id: 'interactive', title: 'Point Mode, Click, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Live Data', content: <StateAndControl /> },
    { id: 'formatting', title: 'Locale, Formatting & Custom Tooltips', content: <Formatting /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { RadarChart } from 'fluxo-ui/charts';
import type { RadarChartProps, RadarChartDatum, RadarChartSeries, RadarChartPointInfo, RadarChartAxisInfo } from 'fluxo-ui/charts';`;

const RadarChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Radar Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive radar (spider) charts comparing several series across many axes, with polygon or circular grids, straight or smooth shapes, fills,
                markers and value labels, shared or per-axis scales, reference rings, axis and point tooltips, a toggleable legend, smoothly morphing updates,
                a loading placeholder, server rendering and full keyboard and screen reader support. No chart library required.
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
            <PropsTable props={radarChartProps} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                RadarChartDatum
            </h3>
            <PropsTable props={radarChartDatum} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                RadarChartSeries
            </h3>
            <PropsTable props={radarChartSeries} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                RadarChartReferenceRing
            </h3>
            <PropsTable props={radarChartReferenceRing} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                RadarChartPointInfo
            </h3>
            <PropsTable props={radarChartPointInfo} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                RadarChartAxisInfo
            </h3>
            <PropsTable props={radarChartAxisInfo} />
        </section>
    </PageLayout>
);

export default RadarChartPage;
