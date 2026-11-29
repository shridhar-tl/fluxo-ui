import React, { useCallback, useState } from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleAnimation } from '../../../charts';
import { Button, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { animationOptions, deviceShare } from './waffle-story-data';

const durationOptions = [
    { label: '400ms', value: '400' },
    { label: '700ms', value: '700' },
    { label: '1200ms', value: '1200' },
];

const Animations: React.FC = () => {
    const [animation, setAnimation] = useState<WaffleAnimation>('cascade');
    const [duration, setDuration] = useState(700);
    const [replay, setReplay] = useState(0);

    const handleReplay = useCallback(() => setReplay((count) => count + 1), []);

    const code = `<WaffleChart data={devices} animation="${animation}" animationDuration={${duration}} />`;

    return (
        <>
            <ComponentDemo
                title="Entry Animations"
                description="Cells animate in when the chart mounts and whenever the cell allocation changes. Animations are turned off when the user prefers reduced motion."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Animation</span>
                        <SelectButton items={animationOptions} value={animation} onChange={(event) => setAnimation(event.value as WaffleAnimation)} ariaLabel="Animation" />
                    </div>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Duration</span>
                        <SelectButton items={durationOptions} value={String(duration)} onChange={(event) => setDuration(Number(event.value))} ariaLabel="Animation duration" />
                        <Button size="sm" variant="primary" onClick={handleReplay}>
                            Replay
                        </Button>
                    </div>
                    <WaffleChart
                        key={`${animation}-${duration}-${replay}`}
                        title="Sessions by device"
                        data={deviceShare}
                        animation={animation}
                        animationDuration={duration}
                        shape="circle"
                        legend="right"
                        valueLabel="Sessions"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Animations;
