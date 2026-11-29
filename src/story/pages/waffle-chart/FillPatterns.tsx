import React, { useState } from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleFillDirection, WafflePattern, WaffleStartCorner } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { cornerOptions, directionOptions, energyMix, patternOptions } from './waffle-story-data';

const formatTwh = (value: number) => `${value} TWh`;

const FillPatterns: React.FC = () => {
    const [direction, setDirection] = useState<WaffleFillDirection>('row');
    const [corner, setCorner] = useState<WaffleStartCorner>('top-left');
    const [pattern, setPattern] = useState<WafflePattern>('linear');

    const code = `<WaffleChart
    data={energyMix}
    rows={5}
    columns={20}
    fillDirection="${direction}"
    startCorner="${corner}"
    pattern="${pattern}"
/>`;

    return (
        <>
            <ComponentDemo
                title="Fill Direction, Start Corner & Snake Order"
                description="Fill row by row or column by column from any corner. Snake order reverses every other line so each segment stays in one piece."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Direction</span>
                        <SelectButton items={directionOptions} value={direction} onChange={(event) => setDirection(event.value as WaffleFillDirection)} ariaLabel="Fill direction" />
                    </div>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Start</span>
                        <SelectButton items={cornerOptions} value={corner} onChange={(event) => setCorner(event.value as WaffleStartCorner)} ariaLabel="Start corner" />
                    </div>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Order</span>
                        <SelectButton items={patternOptions} value={pattern} onChange={(event) => setPattern(event.value as WafflePattern)} ariaLabel="Fill order" />
                    </div>
                    <WaffleChart
                        title="Electricity generation mix"
                        data={energyMix}
                        rows={5}
                        columns={20}
                        cellSize={22}
                        width="100%"
                        fillDirection={direction}
                        startCorner={corner}
                        pattern={pattern}
                        legendValue="value-percent"
                        formatValue={formatTwh}
                        valueLabel="Generation"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default FillPatterns;
