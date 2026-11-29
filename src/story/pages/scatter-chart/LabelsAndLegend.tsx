import React from 'react';

import { ScatterChart } from '../../../components';
import type { ScatterChartSeries } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { cardGridStyle, cardStyle, cardTitleStyle, countrySeries } from './scatter-chart-story-data';

const shapeSeries: ScatterChartSeries[] = (['circle', 'square', 'diamond', 'triangle', 'cross'] as const).map((marker, i) => ({
    key: marker,
    label: marker[0].toUpperCase() + marker.slice(1),
    marker,
    markerSize: 6,
    data: Array.from({ length: 6 }, (_, j) => ({ x: j * 2 + 1, y: i * 3 + 2 + ((j * 7 + i * 3) % 5) * 0.4 })),
}));

const teamSeries: ScatterChartSeries[] = [
    {
        key: 'team',
        label: 'Team',
        valueLabels: true,
        data: [
            { label: 'Ava', x: 3, y: 82 },
            { label: 'Ben', x: 7, y: 91 },
            { label: 'Chen', x: 1, y: 64 },
            { label: 'Dara', x: 5, y: 77 },
            { label: 'Eli', x: 9, y: 95 },
            { label: 'Fay', x: 4, y: 70 },
        ],
    },
];

const formatYears = (value: number) => `${value} yrs`;

const code = `<ScatterChart series={series} legendPosition="right" />

<ScatterChart series={[{ key: 'team', label: 'Team', valueLabels: true, data: people }]} />

<ScatterChart series={countries} valueLabels labelContent="size" legendPosition="bottom" showSizeLegend={false} />`;

const LabelsAndLegend: React.FC = () => (
    <>
        <ComponentDemo
            title="Markers, Labels & Legend"
            description="Pick a marker per series. Point labels show the point label, x, y, both or the size; labels that would overlap are skipped. Hover or focus a legend item to highlight its series, and place the legend on any side."
        >
            <div style={cardGridStyle}>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Marker shapes, legend on the right</span>
                    <ScatterChart series={shapeSeries} legendPosition="right" height={260} ariaLabel="Marker shapes" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Named points</span>
                    <ScatterChart series={teamSeries} xAxisLabel="Experience" yAxisLabel="Score" formatX={formatYears} height={260} ariaLabel="Experience against score" />
                </div>
                <div style={cardStyle}>
                    <span style={cardTitleStyle}>Size labels, legend at the bottom</span>
                    <ScatterChart
                        series={countrySeries}
                        xScale="log"
                        valueLabels
                        labelContent="size"
                        legendPosition="bottom"
                        showSizeLegend={false}
                        sizeRange={[4, 22]}
                        height={260}
                        ariaLabel="Population by country"
                    />
                </div>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default LabelsAndLegend;
