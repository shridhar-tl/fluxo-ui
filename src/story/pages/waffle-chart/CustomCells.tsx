import React from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleCellRenderProps } from '../../../charts';
import { Card } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { captionStyle, deviceShare, seatSales, trafficSources } from './waffle-story-data';

const hexPoints = (x: number, y: number, size: number): string => {
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size / 2;
    return [0, 1, 2, 3, 4, 5]
        .map((step) => {
            const angle = (Math.PI / 3) * step - Math.PI / 6;
            return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
        })
        .join(' ');
};

const renderHexagon = ({ x, y, size }: WaffleCellRenderProps) => <polygon points={hexPoints(x, y, size)} fill="currentColor" />;

const renderSeat = ({ x, y, size, segment }: WaffleCellRenderProps) => (
    <>
        <rect x={x + size * 0.1} y={y} width={size * 0.8} height={size * 0.7} rx={size * 0.2} fill="currentColor" />
        <rect x={x} y={y + size * 0.55} width={size} height={size * 0.3} rx={size * 0.15} fill="currentColor" opacity={segment.isEmpty ? 1 : 0.75} />
    </>
);

const code = `<WaffleChart
    data={traffic}
    renderCell={({ x, y, size }) => <polygon points={hexagon(x, y, size)} fill="currentColor" />}
/>

<WaffleChart data={devices} total={100} variant="outline" shape="circle" strokeWidth={3} />`;

const CustomCells: React.FC = () => (
    <>
        <ComponentDemo title="Custom Cells & Stroke Width" description="Draw any SVG per cell with renderCell. Use currentColor so cells follow segment colors, hover dimming and the empty color.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', width: '100%' }}>
                <Card title="Hexagon cells" padding="md">
                    <WaffleChart data={trafficSources} renderCell={renderHexagon} cellGap={2} width="100%" legendValue="percent" valueLabel="Traffic" />
                </Card>
                <Card title="Seat map" padding="md">
                    <WaffleChart
                        data={seatSales}
                        total={180}
                        rows={9}
                        columns={20}
                        renderCell={renderSeat}
                        emptyLabel="Available"
                        legendValue="value"
                        cellGap={3}
                        width="100%"
                        valueLabel="Seats"
                    />
                    <div style={captionStyle}>132 of 180 seats sold</div>
                </Card>
                <Card title="Thick outline" padding="md">
                    <WaffleChart data={deviceShare} total={100} variant="outline" shape="circle" strokeWidth={3} width="100%" legend="none" valueLabel="Devices" />
                </Card>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default CustomCells;
