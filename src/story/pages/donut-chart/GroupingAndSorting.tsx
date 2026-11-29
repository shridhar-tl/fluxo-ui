import React, { useState } from 'react';

import { DonutChart } from '../../../charts';
import type { DonutChartSort } from '../../../charts';
import { SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { browserData, chartFrameStyle } from './donut-chart-story-data';

const sortItems = [
    { value: 'descending', label: 'Largest first' },
    { value: 'ascending', label: 'Smallest first' },
    { value: 'none', label: 'Data order' },
];

const controlStyle: React.CSSProperties = { ...panelStyle, display: 'flex', flexWrap: 'wrap', gap: '1rem 1.5rem', width: '100%' };
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem', minWidth: 220, flex: '1 1 220px' };

const GroupingAndSorting: React.FC = () => {
    const [threshold, setThreshold] = useState(3);
    const [sort, setSort] = useState<DonutChartSort>('descending');
    const code = `<DonutChart
    data={browsers}
    sort="${sort}"
    groupThreshold={${formatDecimal(threshold / 100, 3)}}
    otherLabel="Other browsers"
/>`;

    return (
        <>
            <ComponentDemo
                title="Group the Long Tail into Other"
                description="groupThreshold combines every slice below a share into one Other slice so small values stay readable. Hover Other to see what it contains. sort orders slices by value; Other always comes last."
            >
                <div style={stackStyle}>
                    <div style={controlStyle}>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>{`Group below · ${threshold}%`}</span>
                            <Slider
                                value={threshold}
                                min={0}
                                max={10}
                                step={1}
                                snap
                                valueFormat={formatDecimal}
                                onChange={(value) => setThreshold(roundValue(value as number, 0))}
                                ariaLabel="Group threshold in percent"
                            />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Sort</span>
                            <SelectButton items={sortItems} value={sort} onChange={(event) => setSort(event.value as DonutChartSort)} ariaLabel="Sort order" />
                        </div>
                    </div>
                    <div style={chartFrameStyle}>
                        <DonutChart
                            data={browserData}
                            sort={sort}
                            groupThreshold={threshold / 100}
                            otherLabel="Other browsers"
                            labelPosition="outside"
                            labelContent="label-percent"
                            showLegend={false}
                            height={300}
                            ariaLabel="Browser market share"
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

export default GroupingAndSorting;
