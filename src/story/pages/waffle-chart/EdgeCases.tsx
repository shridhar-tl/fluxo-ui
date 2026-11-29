import React, { useState } from 'react';

import { WaffleChart } from '../../../charts';
import { Card, InputSwitch } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { captionStyle, compactNumber, duplicateSegments, hugeSegments, invalidValues, overflowSegments, tinySegments } from './waffle-story-data';

const emptyData: never[] = [];

const code = `<WaffleChart data={[]} />
<WaffleChart data={[{ label: 'Negative', value: -12 }, { label: 'NaN', value: NaN }]} />
<WaffleChart data={browsers} keepSmallSegments={false} />
<WaffleChart data={bookings} total={50} />
<WaffleChart data={population} unitValue={1} maxCells={400} />`;

const EdgeCases: React.FC = () => {
    const [keepSmall, setKeepSmall] = useState(true);

    return (
        <>
            <ComponentDemo title="Edge Cases" description="Invalid values, tiny shares, overflowing totals and very large numbers are handled without breaking the grid.">
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Small shares</span>
                        <InputSwitch checked={keepSmall} onChange={(event) => setKeepSmall(Boolean(event.value))} label="Keep at least one cell" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem', width: '100%' }}>
                        <Card title="No data" padding="sm">
                            <WaffleChart data={emptyData} cellSize={16} width="100%" />
                            <div style={captionStyle}>An empty grid with an accessible no-data summary.</div>
                        </Card>
                        <Card title="Zero, negative and NaN" padding="sm">
                            <WaffleChart data={invalidValues} cellSize={16} width="100%" legendValue="value" />
                            <div style={captionStyle}>Invalid values count as zero.</div>
                        </Card>
                        <Card title="Tiny shares" padding="sm">
                            <WaffleChart data={tinySegments} keepSmallSegments={keepSmall} cellSize={16} width="100%" />
                            <div style={captionStyle}>0.38% and 0.12% get a cell each, or are flagged as below one cell.</div>
                        </Card>
                        <Card title="Data above total" padding="sm">
                            <WaffleChart data={overflowSegments} total={50} cellSize={16} width="100%" legendValue="value-percent" />
                            <div style={captionStyle}>A total of 50 is raised to the data sum of 80.</div>
                        </Card>
                        <Card title="Huge values" padding="sm">
                            <WaffleChart
                                data={hugeSegments}
                                unitValue={1}
                                unitLabel="people"
                                maxCells={400}
                                columns={20}
                                cellSize={10}
                                cellGap={2}
                                width="100%"
                                formatValue={compactNumber}
                                animation="fade"
                            />
                            <div style={captionStyle}>The unit is scaled up so the grid stays within 400 cells.</div>
                        </Card>
                        <Card title="Duplicate ids, long labels" padding="sm">
                            <WaffleChart data={duplicateSegments} rows={2} columns={5} cellSize={28} width="100%" toggleable legendValue="cells" />
                            <div style={captionStyle}>Ids are made unique and long labels wrap.</div>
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
