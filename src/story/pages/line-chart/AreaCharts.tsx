import React, { useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartAreaFill, LineChartMode } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { chartFrameStyle, energyData, energySeries, trafficData, trafficSeries } from './line-chart-story-data';

const modeItems = [
    { value: 'normal', label: 'Overlapping' },
    { value: 'stacked', label: 'Stacked' },
    { value: 'percent', label: '100%' },
];
const fillItems = [
    { value: 'gradient', label: 'Gradient' },
    { value: 'solid', label: 'Solid' },
];

const code = `<LineChart data={traffic} series={channels} area areaFill="gradient" curve="smooth" />

<LineChart data={generation} series={sources} mode="stacked" curve="smooth" />
<LineChart data={generation} series={sources} mode="percent" />`;

const AreaCharts: React.FC = () => {
    const [mode, setMode] = useState<LineChartMode>('stacked');
    const [fill, setFill] = useState<LineChartAreaFill>('gradient');

    return (
        <>
            <ComponentDemo title="Area Fills" description="area fills under each line with a gradient or solid fill. The value axis includes zero whenever areas are drawn.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Fill</span>
                        <SelectButton items={fillItems} value={fill} onChange={(event) => setFill(event.value as LineChartAreaFill)} ariaLabel="Area fill" />
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart data={trafficData} series={trafficSeries} area areaFill={fill} curve="smooth" ariaLabel="Monthly visits by channel" />
                    </div>
                </div>
            </ComponentDemo>
            <ComponentDemo title="Stacked & 100% Areas" description="Stacked areas show how parts add up to a total; percent mode compares shares. Tooltips list each value with its share and the total.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Mode</span>
                        <SelectButton items={modeItems} value={mode} onChange={(event) => setMode(event.value as LineChartMode)} ariaLabel="Stacking mode" />
                    </div>
                    <div style={chartFrameStyle}>
                        <LineChart
                            data={energyData}
                            series={energySeries}
                            mode={mode}
                            area
                            curve="smooth"
                            yAxisLabel={mode === 'percent' ? 'Share' : 'Output (MW)'}
                            ariaLabel="Electricity generation by source over a day"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default AreaCharts;
