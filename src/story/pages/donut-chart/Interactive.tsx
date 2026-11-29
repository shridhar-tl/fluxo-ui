import React, { useCallback, useState } from 'react';

import { DonutChart } from '../../../charts';
import type { DonutChartSliceInfo } from '../../../charts';
import { Button } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, trafficData } from './donut-chart-story-data';

const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

const code = `const [selected, setSelected] = useState<string[]>([]);

<DonutChart
    data={visits}
    selectionMode="multiple"
    selectedKeys={selected}
    onSelectionChange={setSelected}
    onSliceClick={(slice) => setLastClicked(slice)}
    onHover={(slice) => setHovered(slice)}
/>`;

const Interactive: React.FC = () => {
    const [selected, setSelected] = useState<string[]>(['search']);
    const [clicked, setClicked] = useState<DonutChartSliceInfo | null>(null);
    const [hovered, setHovered] = useState<DonutChartSliceInfo | null>(null);
    const handleClick = useCallback((info: DonutChartSliceInfo) => setClicked(info), []);
    const handleHover = useCallback((info: DonutChartSliceInfo | null) => setHovered(info), []);

    const selectedLabels = trafficData.filter((datum) => datum.key && selected.includes(datum.key)).map((datum) => datum.label);

    return (
        <>
            <ComponentDemo
                title="Selection, Click, Hover & Keyboard"
                description="Click a slice, or focus the chart and use Left / Right, Home / End and Enter or Space to select. Selected slices are pulled out and outlined. Escape hides the tooltip."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <DonutChart
                            data={trafficData}
                            selectionMode="multiple"
                            selectedKeys={selected}
                            onSelectionChange={setSelected}
                            onSliceClick={handleClick}
                            onHover={handleHover}
                            cornerRadius={4}
                            padAngle={1.5}
                            ariaLabel="Visits by traffic source"
                        />
                    </div>
                    <div style={rowStyle}>
                        <Button size="sm" layout="outlined" onClick={() => setSelected([])} disabled={!selected.length}>
                            Clear selection
                        </Button>
                        <Button size="sm" layout="outlined" onClick={() => setSelected(trafficData.map((datum) => datum.key ?? ''))}>
                            Select all
                        </Button>
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {`Selected: ${selectedLabels.length ? selectedLabels.join(', ') : 'none'}. `}
                        {clicked ? `Last clicked ${clicked.datum.label} (${clicked.value} visits). ` : 'No slice clicked yet. '}
                        {hovered ? `Hovering ${hovered.datum.label} at ${percentFormatter.format(hovered.share)}.` : ''}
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
