import React from 'react';

import { Heatmap } from '../../../charts';
import type { HeatmapScaleType } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { latency, latencyHours, services } from './heatmap-story-data';

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1rem',
    width: '100%',
};

const sloThresholds = [100, 250, 1000];
const sloColors = ['#15803d', '#facc15', '#f97316', '#b91c1c'];

const formatMs = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)}s` : `${Math.round(value)}ms`);

const scaleExamples: { scaleType: HeatmapScaleType; title: string; subtitle: string }[] = [
    { scaleType: 'linear', title: 'Linear', subtitle: 'A few spikes wash out everything else' },
    { scaleType: 'sqrt', title: 'Square root', subtitle: 'Gently spreads the low end' },
    { scaleType: 'log', title: 'Logarithmic', subtitle: 'Best for values spanning orders of magnitude' },
    { scaleType: 'quantile', title: 'Quantile', subtitle: 'Equal share of cells per color' },
];

const code = `<Heatmap data={latency} scheme="heat" scaleType="log" formatValue={formatMs} />
<Heatmap data={latency} scheme="heat" scaleType="quantile" steps={5} legend="steps" />
<Heatmap
    data={latency}
    thresholds={[100, 250, 1000]}
    colors={['#15803d', '#facc15', '#f97316', '#b91c1c']}
    legend="steps"
/>`;

const ScalesAndSteps: React.FC = () => (
    <>
        <ComponentDemo title="Scale Types" description="The same skewed latency data on four scales. Pick the one that reveals the most structure.">
            <div style={gridStyle}>
                {scaleExamples.map((example) => (
                    <Card key={example.scaleType} title={example.title} subtitle={example.subtitle} padding="sm">
                        <Heatmap data={latency} xLabels={latencyHours} yLabels={services} scheme="heat" scaleType={example.scaleType} formatValue={formatMs} cellHeight={22} />
                    </Card>
                ))}
            </div>
        </ComponentDemo>
        <div className="mt-4" />
        <ComponentDemo title="Discrete Steps & Thresholds" description="Bucket values into levels with steps, or set exact breakpoints with thresholds. Hover or click a legend swatch to highlight its cells.">
            <div style={gridStyle}>
                <Card title="Quantile · 5 steps" padding="sm">
                    <Heatmap
                        data={latency}
                        xLabels={latencyHours}
                        yLabels={services}
                        scheme="ocean"
                        scaleType="quantile"
                        steps={5}
                        legend="steps"
                        formatValue={formatMs}
                        cellHeight={22}
                    />
                </Card>
                <Card title="SLO thresholds" subtitle="Under 100ms, 250ms, 1s, slower" padding="sm">
                    <Heatmap
                        data={latency}
                        xLabels={latencyHours}
                        yLabels={services}
                        thresholds={sloThresholds}
                        colors={sloColors}
                        legend="steps"
                        formatValue={formatMs}
                        cellHeight={22}
                    />
                </Card>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ScalesAndSteps;
