import React, { useCallback, useState } from 'react';

import { PolarAreaChart } from '../../../components';
import type { PolarAreaChartWedgeInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { channelData, chartFrameStyle, windData, windSeries } from './polar-area-chart-story-data';

const code = `<PolarAreaChart
    data={data}
    onWedgeClick={(wedge) => openReport(wedge.datum)}
    onHover={(wedge) => setHovered(wedge)}
/>

<PolarAreaChart data={data} series={series} onWedgeClick={(wedge) => openReport(wedge.datum, wedge.series)} />`;

const Interactive: React.FC = () => {
    const [clicked, setClicked] = useState<PolarAreaChartWedgeInfo | null>(null);
    const [hovered, setHovered] = useState<PolarAreaChartWedgeInfo | null>(null);
    const [segment, setSegment] = useState<PolarAreaChartWedgeInfo | null>(null);
    const handleClick = useCallback((info: PolarAreaChartWedgeInfo) => setClicked(info), []);
    const handleHover = useCallback((info: PolarAreaChartWedgeInfo | null) => setHovered(info), []);
    const handleSegment = useCallback((info: PolarAreaChartWedgeInfo) => setSegment(info), []);

    return (
        <>
            <ComponentDemo
                title="Click & Hover"
                description="onWedgeClick reports the clicked wedge, which suits drilling into a category. Focus the chart and use Left / Right to move between categories, Home / End to jump, Enter to select and Escape to clear."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <PolarAreaChart data={channelData} onWedgeClick={handleClick} onHover={handleHover} ariaLabel="Visits by channel" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {clicked ? `Last clicked ${clicked.datum.label}: ${clicked.value}. ` : 'No wedge clicked yet. '}
                        {hovered ? `Hovering ${hovered.datum.label}.` : ''}
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo title="Segment Click" description="In stacked mode the click reports the series of the segment as well, and Up / Down move between segments of the focused category.">
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <PolarAreaChart data={windData} series={windSeries} showCategoryLabels onWedgeClick={handleSegment} ariaLabel="Share of hours by wind direction and speed" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {segment ? `${segment.datum.label}, ${segment.series?.label}: ${segment.value} of ${segment.total}.` : 'Click a segment or press Enter on it.'}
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
