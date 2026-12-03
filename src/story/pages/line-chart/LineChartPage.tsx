import React from 'react';

import lineChartPropsJson from '../../../components/line-chart/LineChart.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import AreaCharts from './AreaCharts';
import AxesAndScales from './AxesAndScales';
import BasicUsage from './BasicUsage';
import CurvesAndStyles from './CurvesAndStyles';
import CustomXLabels from './CustomXLabels';
import EdgeCases from './EdgeCases';
import Formatting from './Formatting';
import Interactive from './Interactive';
import LabelsAndAnnotations from './LabelsAndAnnotations';
import LargeData from './LargeData';
import MissingData from './MissingData';
import Playground from './Playground';
import StateAndControl from './StateAndControl';
import TimeSeries from './TimeSeries';
import ZonesAndThresholds from './ZonesAndThresholds';

const { lineChartProps, lineChartSeries, lineChartPointInfo, lineChartIndexInfo, lineChartXLabelContext } = lineChartPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'A single line' },
    { id: 'playground', title: 'Playground', description: 'Every option' },
    { id: 'curves', title: 'Curves & Styles', description: 'Splines, steps, markers' },
    { id: 'areas', title: 'Area Charts', description: 'Fills and stacking' },
    { id: 'time-series', title: 'Time Series', description: 'Dates, events, periods' },
    { id: 'large-data', title: 'Huge Datasets', description: 'Zoom and navigator' },
    { id: 'axes', title: 'Axes & Scales', description: 'Log scale, ticks, sizing' },
    { id: 'zones', title: 'Zones & Thresholds', description: 'Color by value' },
    { id: 'labels', title: 'Labels & Annotations', description: 'Values and end labels' },
    { id: 'custom-x-labels', title: 'Custom X Labels', description: 'Images and any content' },
    { id: 'missing', title: 'Missing Data', description: 'Gaps and nulls' },
    { id: 'interactive', title: 'Interactive', description: 'Click and keyboard' },
    { id: 'state-control', title: 'State & Control', description: 'Loading, legend, zoom' },
    { id: 'formatting', title: 'Formatting', description: 'Locale and tooltips' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Unusual data' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'playground', title: 'Playground', content: <Playground /> },
    { id: 'curves', title: 'Curves, Line Styles & Markers', content: <CurvesAndStyles /> },
    { id: 'areas', title: 'Area, Stacked & 100% Charts', content: <AreaCharts /> },
    { id: 'time-series', title: 'Time Series, Events & Dual Axes', content: <TimeSeries /> },
    { id: 'large-data', title: 'Huge Datasets, Zoom & Navigator', content: <LargeData /> },
    { id: 'axes', title: 'Logarithmic Scale, Axis Control & Sizing', content: <AxesAndScales /> },
    { id: 'zones', title: 'Zones, Thresholds & Point Colors', content: <ZonesAndThresholds /> },
    { id: 'labels', title: 'Value Labels, End Labels & Annotations', content: <LabelsAndAnnotations /> },
    { id: 'custom-x-labels', title: 'Images & Custom X Axis Labels', content: <CustomXLabels /> },
    { id: 'missing', title: 'Missing Data', content: <MissingData /> },
    { id: 'interactive', title: 'Click, Keyboard & Screen Readers', content: <Interactive /> },
    { id: 'state-control', title: 'Loading, Controlled Legend & Controlled Zoom', content: <StateAndControl /> },
    { id: 'formatting', title: 'Locale, Formatting & Custom Tooltips', content: <Formatting /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const importCode = `import { LineChart } from 'fluxo-ui/charts';
import type { LineChartProps, LineChartSeries, LineChartDatum, LineChartPointInfo, LineChartIndexInfo, LineChartXRange, LineChartXLabelContext } from 'fluxo-ui/charts';`;

const LineChartPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Line Chart
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Responsive line, spline, step and area charts with stacked and 100% areas, category, numeric and time axes with time zone support, logarithmic
                and dual value axes, value zones, reference lines and bands on both axes, value and end labels, index and nearest tooltips with crosshairs,
                drag and wheel zoom, a range navigator, Largest-Triangle-Three-Buckets downsampling for hundreds of thousands of points, a toggleable legend,
                a loading skeleton, server rendering and full keyboard and screen reader support. No chart library required.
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
            <PropsTable props={lineChartProps} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                LineChartSeries
            </h3>
            <PropsTable props={lineChartSeries} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                LineChartPointInfo
            </h3>
            <PropsTable props={lineChartPointInfo} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                LineChartIndexInfo
            </h3>
            <PropsTable props={lineChartIndexInfo} />
            <h3 className="text-xl font-semibold mt-8 mb-4" style={headingStyle}>
                LineChartXLabelContext
            </h3>
            <PropsTable props={lineChartXLabelContext} />
        </section>
    </PageLayout>
);

export default LineChartPage;
