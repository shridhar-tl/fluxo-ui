import React, { useCallback, useState } from 'react';

import { BarChart } from '../../../components';
import type { BarChartBarInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, taskData, taskSeries } from './bar-chart-story-data';

const code = `<BarChart
    orientation="horizontal"
    data={tasksByTeam}
    series={[{ key: 'tasks', label: 'Open tasks', color: 'info' }]}
    barSize={36}
    onBarClick={(info) => setSelected(info)}
/>`;

const Interactive: React.FC = () => {
    const [selected, setSelected] = useState<BarChartBarInfo | null>(null);
    const handleClick = useCallback((info: BarChartBarInfo) => setSelected(info), []);

    return (
        <>
            <ComponentDemo
                title="Click & Keyboard"
                description="Focus the chart and use the arrow keys, Home and End to move between bars. Press Enter or click a bar to select it; Escape hides the tooltip."
            >
                <div style={stackStyle}>
                    <div style={chartFrameStyle}>
                        <BarChart orientation="horizontal" data={taskData} series={taskSeries} barSize={36} onBarClick={handleClick} ariaLabel="Open tasks per team" />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {selected ? `Selected ${selected.datum.label}: ${selected.value} open tasks` : 'No bar selected yet.'}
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
