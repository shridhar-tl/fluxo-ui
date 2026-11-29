import React from 'react';

import polarAreaChartPropsJson from '../../../components/polar-area-chart/PolarAreaChart.props.json';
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
import ShapesAndAngles from './ShapesAndAngles';
import StackedSeries from './StackedSeries';
import StateAndControl from './StateAndControl';

const { polarAreaChartProps, polarAreaChartDatum, polarAreaChartSeries, polarAreaChartReferenceRing, polarAreaChartWedgeInfo } = polarAreaChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'A simple polar area' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'stacked', title: 'Stacked Series', description: 'Wind rose' },
    { id: 'shapes', title: 'Angles & Styles', description: 'Sectors and wedges' },
    { id: 'scales', title: 'Scales & Rings', description: 'Ranges and targets' },
    { id: 'labels', title: 'Labels & Legend', description: 'Values and names' },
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
    { id: 'stacked', title: 'Stacked Series & Wind Roses', content: <StackedSeries /> },
    { id: 'shapes', title: 'Angles, Inner Radius & Wedge Styles', content: <ShapesAndAngles /> },
    { id: 'scales', title: 'Linear & Area Scales, Ranges & Reference Rings', content: <ScalesAndRings /> },
    { id: 'labels', title: 'Category Labels, Value Labels & Legend', content: <LabelsAndLegend /> },
    { id: 'interactive', title: 'Click, Hover, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Live Data', content: <StateAndControl /> },
    { id: 'formatting', title: 'Locale, Formatting & Custom Tooltips', content: <Formatting /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { PolarAreaChart } from 'fluxo-ui/charts';
import type { PolarAreaChartProps, PolarAreaChartDatum, PolarAreaChartSeries, PolarAreaChartWedgeInfo } from 'fluxo-ui/charts';`;

const PolarAreaChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Polar Area Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive polar area (coxcomb) charts where every category gets an equal angle and a radius set by its value, with stacked series for wind roses,
                full circles or any sector, an optional inner radius, gaps and rounded wedges, linear or area scales, reference rings, category and value
                labels, a toggleable legend, smoothly animated updates, a loading placeholder, server rendering and full keyboard and screen reader support. No
                chart library required.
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
            <PropsTable props={polarAreaChartProps} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                PolarAreaChartDatum
            </h3>
            <PropsTable props={polarAreaChartDatum} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                PolarAreaChartSeries
            </h3>
            <PropsTable props={polarAreaChartSeries} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                PolarAreaChartReferenceRing
            </h3>
            <PropsTable props={polarAreaChartReferenceRing} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                PolarAreaChartWedgeInfo
            </h3>
            <PropsTable props={polarAreaChartWedgeInfo} />
        </section>
    </PageLayout>
);

export default PolarAreaChartPage;
