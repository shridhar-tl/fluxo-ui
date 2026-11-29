import React, { useCallback, useState } from 'react';

import { LineChart } from '../../../components';
import type { LineChartIndexInfo, LineChartPointInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, trafficData, trafficSeries } from './line-chart-story-data';

const code = `<LineChart
    data={traffic}
    series={channels}
    tooltipMode="nearest"
    onPointClick={(point) => setSelected(point)}
    onHover={(info) => setHovered(info)}
/>`;

const Interactive: React.FC = () => {
    const [selected, setSelected] = useState<LineChartPointInfo | null>(null);
    const [hovered, setHovered] = useState<LineChartIndexInfo | null>(null);
    const handleClick = useCallback((info: LineChartPointInfo) => setSelected(info), []);
    const handleHover = useCallback((info: LineChartIndexInfo | null) => setHovered(info), []);

    return (
        <>
            <ComponentDemo
                title="Click, Hover & Keyboard"
                description="Focus the chart and use Left / Right to move along x, Up / Down to move between lines, Page Up / Page Down to jump and Home / End for the ends. Enter or a click selects the point; Escape hides the tooltip."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={trafficData}
                            series={trafficSeries}
                            tooltipMode="nearest"
                            onPointClick={handleClick}
                            onHover={handleHover}
                            ariaLabel="Monthly visits by channel"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {selected ? `Selected ${selected.series.label} in ${String(selected.datum.x)}: ${selected.value} visits.` : 'No point selected yet.'}
                        {hovered?.point ? ` Hovering ${hovered.point.series.label} in ${String(hovered.datum.x)}.` : ''}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Interactive;
