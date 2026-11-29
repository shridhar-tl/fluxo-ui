import React, { useCallback, useState } from 'react';

import { ScatterChart } from '../../../components';
import type { ScatterChartPointInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, countrySeries } from './scatter-chart-story-data';

const code = `<ScatterChart
    series={countries}
    onPointClick={(point) => openCountry(point.point.key)}
    onHover={(point) => setHovered(point)}
/>`;

const describe = (info: ScatterChartPointInfo) => `${info.point.label ?? info.series.label} (${info.series.label})`;

const Interactive: React.FC = () => {
    const [clicked, setClicked] = useState<ScatterChartPointInfo | null>(null);
    const [hovered, setHovered] = useState<ScatterChartPointInfo | null>(null);
    const handleClick = useCallback((info: ScatterChartPointInfo) => setClicked(info), []);
    const handleHover = useCallback((info: ScatterChartPointInfo | null) => setHovered(info), []);

    return (
        <>
            <ComponentDemo
                title="Click, Hover & Keyboard"
                description="onPointClick reports the clicked point. Focus the chart and use Left / Right to move through a series in order of x, Up / Down to switch series, Page Up / Page Down to jump, Home / End for the ends, Enter to select and Escape to clear. Screen readers hear every point and get a table of all values."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <ScatterChart
                            series={countrySeries}
                            xScale="log"
                            xAxisLabel="GDP per capita"
                            yAxisLabel="Life expectancy"
                            sizeLabel="Population (M)"
                            onPointClick={handleClick}
                            onHover={handleHover}
                            ariaLabel="GDP, life expectancy and population by country"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {clicked ? `Last selected ${describe(clicked)}. ` : 'No point selected yet. '}
                        {hovered ? `Hovering ${describe(hovered)}.` : ''}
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
