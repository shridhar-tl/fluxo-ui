import React, { useMemo, useState } from 'react';

import { ScatterChart } from '../../../charts';
import type { ScatterChartViewport } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { formatDecimal } from '../../story-format';
import { chartFrameStyle, createLargeSeries } from './scatter-chart-story-data';

const clusterB: ScatterChartViewport = { xMin: 35, xMax: 75, yMin: 45, yMax: 85 };
const clusterA: ScatterChartViewport = { xMin: 5, xMax: 35, yMin: 15, yMax: 45 };

const code = `const [viewport, setViewport] = useState<ScatterChartViewport | null>(null);

<ScatterChart
    series={clusters}
    zoomable
    viewport={viewport}
    onViewportChange={setViewport}
/>

<Button onClick={() => setViewport({ xMin: 35, xMax: 75, yMin: 45, yMax: 85 })}>Zoom to cluster B</Button>`;

const describe = (viewport: ScatterChartViewport | null) =>
    viewport
        ? `Showing x ${formatDecimal(viewport.xMin)} – ${formatDecimal(viewport.xMax)}, y ${formatDecimal(viewport.yMin)} – ${formatDecimal(viewport.yMax)}.`
        : 'Showing everything.';

const ZoomAndLargeData: React.FC = () => {
    const series = useMemo(() => createLargeSeries(3000), []);
    const [viewport, setViewport] = useState<ScatterChartViewport | null>(null);

    return (
        <>
            <ComponentDemo
                title="Zoom & 3,000 Points"
                description="With zoomable, drag a box to zoom, drag a thin box to zoom one axis, hold Ctrl or Cmd and scroll, or focus the chart and press plus or minus. Escape or the Reset zoom button shows everything again. Pass viewport to drive the zoom from your own controls."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <Button size="sm" layout="outlined" onClick={() => setViewport(clusterA)}>
                            Zoom to cluster A
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setViewport(clusterB)}>
                            Zoom to cluster B
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setViewport(null)} disabled={!viewport}>
                            Show everything
                        </Button>
                    </div>
                    <div style={chartFrameStyle}>
                        <ScatterChart
                            series={series}
                            zoomable
                            viewport={viewport}
                            onViewportChange={setViewport}
                            fillOpacity={0.55}
                            height={380}
                            accessibleTableLimit={300}
                            ariaLabel="Three clusters of 1,000 points each"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {describe(viewport)}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ZoomAndLargeData;
