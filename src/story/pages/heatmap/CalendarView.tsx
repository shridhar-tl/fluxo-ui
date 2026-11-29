import React, { useState } from 'react';

import { CalendarHeatmap } from '../../../charts';
import { Card, InputSwitch, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { contributions, contributionTotal, quarterEnd, quarterStart, workouts } from './heatmap-story-data';

const weekStartItems = [
    { value: '0', label: 'Sunday' },
    { value: '1', label: 'Monday' },
    { value: '6', label: 'Saturday' },
];

const weekdayItems = [
    { value: 'alternate', label: 'Alternate' },
    { value: 'all', label: 'All' },
    { value: 'none', label: 'None' },
];

const code = `import { CalendarHeatmap } from 'fluxo-ui/charts';

<CalendarHeatmap
    data={[{ date: '2026-03-14', value: 4 }, { date: '2026-03-15', value: 9 }]}
    valueLabel="contributions"
    weekStart={1}
    highlightToday
/>

<CalendarHeatmap
    data={{ '2026-09-02': 45, '2026-09-04': 30 }}
    startDate="2026-09-01"
    endDate="2026-11-30"
    orientation="vertical"
    cellSize={22}
    scheme="warning"
    legend="gradient"
/>`;

const CalendarView: React.FC = () => {
    const [weekStart, setWeekStart] = useState('0');
    const [weekdayMode, setWeekdayMode] = useState('alternate');
    const [highlightToday, setHighlightToday] = useState(true);

    const showWeekdayLabels = weekdayMode === 'alternate' ? 'alternate' : weekdayMode === 'all';

    return (
        <>
            <ComponentDemo
                title="Contribution Calendar"
                description="A year of daily values, one column per week. Zero days use the empty color. On narrow screens the calendar scrolls to the latest week."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Week starts</span>
                        <SelectButton items={weekStartItems} value={weekStart} onChange={(event) => setWeekStart(event.value)} ariaLabel="Week starts on" />
                    </div>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Weekdays</span>
                        <SelectButton items={weekdayItems} value={weekdayMode} onChange={(event) => setWeekdayMode(event.value)} ariaLabel="Weekday labels" />
                        <InputSwitch checked={highlightToday} onChange={(event) => setHighlightToday(event.value)} label="Highlight today" />
                    </div>
                    <Card padding="md" title={`${contributionTotal.toLocaleString()} contributions in the last year`}>
                        <CalendarHeatmap
                            data={contributions}
                            valueLabel="contributions"
                            weekStart={Number(weekStart) as 0 | 1 | 6}
                            showWeekdayLabels={showWeekdayLabels}
                            highlightToday={highlightToday}
                        />
                    </Card>
                </div>
            </ComponentDemo>
            <div className="mt-4" />
            <ComponentDemo title="Vertical Quarter" description="A three-month range with weeks as rows, larger cells and a continuous gradient legend.">
                <div style={{ width: '100%', maxWidth: 360 }}>
                    <Card padding="md" title="Workout minutes">
                        <CalendarHeatmap
                            data={workouts}
                            startDate={quarterStart}
                            endDate={quarterEnd}
                            orientation="vertical"
                            weekStart={1}
                            showWeekdayLabels
                            cellSize={22}
                            cellGap={4}
                            scheme="warning"
                            steps={0}
                            legend="gradient"
                            valueLabel="min"
                            cellShape="circle"
                        />
                    </Card>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default CalendarView;
