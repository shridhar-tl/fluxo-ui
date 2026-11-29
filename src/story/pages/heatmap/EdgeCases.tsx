import React, { useState } from 'react';

import { CalendarHeatmap, Heatmap } from '../../../charts';
import { Button, Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { constantRows, hugeRows, negativeRows, quarterlyCells, raggedRows } from './heatmap-story-data';

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1rem',
    width: '100%',
};

const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
const zones = ['North', 'South', 'East'];
const singleValue = [[42]];
const singleX = ['Today'];
const singleY = ['Tasks'];
const shortRange: Record<string, number> = { '2026-02-27': 3, '2026-02-28': 0, '2026-03-02': 8, 'not-a-date': 5 };
const noData: number[][] = [];
const loadedRows = constantRows.map((row, r) => row.map((v, c) => v * (r + 1) + c));

const code = `<Heatmap data={[]} xLabels={['A', 'B']} yLabels={['1', '2']} emptyMessage="Nothing recorded yet" />
<Heatmap loading />
<Heatmap data={[[4, 8, 15], [7, null], [], [12, NaN, Infinity]]} />
<Heatmap data={cells} aggregate="sum" xLabels={['Q1', 'Q2', 'Q3', 'Q4']} />
<CalendarHeatmap data={[]} startDate="2026-02-27" endDate="2026-03-03" />`;

const EdgeCases: React.FC = () => {
    const [loading, setLoading] = useState(true);

    return (
        <>
            <ComponentDemo title="Edge Cases" description="Missing, invalid, duplicate, constant, negative and very large values, plus empty and loading states.">
                <div style={stackStyle}>
                    <div style={gridStyle}>
                        <Card title="No data" subtitle="Labels without values" padding="sm">
                            <Heatmap data={noData} xLabels={quarters} yLabels={zones} emptyMessage="Nothing recorded yet" cellHeight={28} />
                        </Card>
                        <Card title="Nothing at all" subtitle="No data and no labels" padding="sm">
                            <Heatmap data={noData} />
                        </Card>
                        <Card
                            title="Loading"
                            subtitle="Placeholder grid"
                            padding="sm"
                            actions={<Button label={loading ? 'Finish' : 'Reload'} size="sm" variant="secondary" onClick={() => setLoading((v) => !v)} />}
                        >
                            <Heatmap data={loading ? noData : loadedRows} loading={loading} cellHeight={28} />
                        </Card>
                        <Card title="Ragged rows, null, NaN, Infinity" subtitle="Invalid values render empty" padding="sm">
                            <Heatmap data={raggedRows} scheme="ocean" showValues minCellSize={28} />
                        </Card>
                        <Card title="Cell list with gaps & duplicates" subtitle="South · Q2 sums two entries" padding="sm">
                            <Heatmap data={quarterlyCells} xLabels={quarters} aggregate="sum" showValues scheme="success" cellHeight={30} />
                        </Card>
                        <Card title="All values equal" padding="sm">
                            <Heatmap data={constantRows} showValues cellHeight={30} />
                        </Card>
                        <Card title="Negative only" padding="sm">
                            <Heatmap data={negativeRows} scheme="danger" reverse showValues cellHeight={30} />
                        </Card>
                        <Card title="Huge numbers" subtitle="Compact in cells, full in tooltips" padding="sm">
                            <Heatmap data={hugeRows} scheme="magma" scaleType="log" showValues minCellSize={44} cellHeight={34} />
                        </Card>
                        <Card title="Single cell" padding="sm">
                            <Heatmap data={singleValue} xLabels={singleX} yLabels={singleY} showValues cellSize={56} legend="none" />
                        </Card>
                        <Card title="Five-day calendar" subtitle="Partial first and last weeks" padding="sm">
                            <CalendarHeatmap
                                data={shortRange}
                                startDate="2026-02-27"
                                endDate="2026-03-03"
                                cellSize={18}
                                showWeekdayLabels
                            />
                        </Card>
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default EdgeCases;
