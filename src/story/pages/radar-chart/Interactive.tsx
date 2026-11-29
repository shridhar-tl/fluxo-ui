import React, { useCallback, useState } from 'react';

import { RadarChart } from '../../../components';
import type { RadarChartAxisInfo, RadarChartPointInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, productData, productSeries, skillData, skillSeries } from './radar-chart-story-data';

const code = `<RadarChart
    data={data}
    series={series}
    tooltipMode="point"
    onPointClick={(point) => setClicked(point)}
    onHover={(axis) => setHovered(axis)}
/>

<RadarChart data={data} series={series} onAxisClick={(axis) => openDetails(axis.datum)} />`;

const Interactive: React.FC = () => {
    const [clicked, setClicked] = useState<RadarChartPointInfo | null>(null);
    const [hovered, setHovered] = useState<RadarChartAxisInfo | null>(null);
    const [axisClicked, setAxisClicked] = useState<RadarChartAxisInfo | null>(null);
    const handleClick = useCallback((info: RadarChartPointInfo) => setClicked(info), []);
    const handleHover = useCallback((info: RadarChartAxisInfo | null) => setHovered(info), []);
    const handleAxisClick = useCallback((info: RadarChartAxisInfo) => setAxisClicked(info), []);

    return (
        <>
            <ComponentDemo
                title="Point Mode, Click & Hover"
                description="With tooltipMode set to point, the tooltip shows only the point nearest the pointer and the other series are dimmed. Focus the chart and use Left / Right to move between axes, Up / Down to move between series, Enter to select and Escape to clear."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <RadarChart
                            data={productData}
                            series={productSeries}
                            max={10}
                            tooltipMode="point"
                            onPointClick={handleClick}
                            onHover={handleHover}
                            ariaLabel="Product ratings compared with two competitors"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {clicked ? `Last clicked ${clicked.series.label} on ${clicked.datum.label}: ${clicked.value}. ` : 'No point clicked yet. '}
                        {hovered?.point ? `Hovering ${hovered.point.series.label} on ${hovered.datum.label}.` : ''}
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo title="Axis Click" description="onAxisClick reports the clicked axis with every value on it, which suits drilling into a category.">
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <RadarChart data={skillData} series={skillSeries} onAxisClick={handleAxisClick} ariaLabel="Skill scores by area" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {axisClicked
                            ? `${axisClicked.datum.label}: ${axisClicked.points.map((point) => `${point.series.label} ${point.value}`).join(', ')}.`
                            : 'Click an axis or press Enter on it.'}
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
