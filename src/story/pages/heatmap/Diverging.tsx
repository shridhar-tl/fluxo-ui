import React from 'react';

import { Heatmap } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { correlation, metrics } from './heatmap-story-data';

const formatCorrelation = (value: number) => value.toFixed(2);

const code = `<Heatmap
    data={correlation}
    xLabels={metrics}
    yLabels={metrics}
    scheme="diverging"
    min={-1}
    max={1}
    center={0}
    showValues
    formatValue={(v) => v.toFixed(2)}
    cellShape="square"
    xLabelOrientation="vertical"
    legendPosition="right"
/>`;

const Diverging: React.FC = () => (
    <>
        <ComponentDemo title="Correlation Matrix" description="Set center to split the scheme around a midpoint. Values print inside cells with text that keeps its contrast on every color.">
            <div style={{ width: '100%', maxWidth: 640 }}>
                <Heatmap
                    data={correlation}
                    xLabels={metrics}
                    yLabels={metrics}
                    scheme="diverging"
                    min={-1}
                    max={1}
                    center={0}
                    showValues
                    formatValue={formatCorrelation}
                    cellShape="square"
                    cellGap={1}
                    minCellSize={40}
                    xLabelOrientation="vertical"
                    legendPosition="right"
                    legendTitle="Correlation"
                    highlight="crosshair"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Diverging;
