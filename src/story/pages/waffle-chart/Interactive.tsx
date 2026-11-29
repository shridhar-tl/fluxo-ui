import React, { useCallback, useMemo, useState } from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleSegmentInfo } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { formatDecimal } from '../../story-format';
import { formatNumber, trafficSources } from './waffle-story-data';

const noneValue = 'none';

const focusItems = [{ label: 'None', value: noneValue }, ...trafficSources.map((segment) => ({ label: segment.label, value: segment.id as string }))];

const renderTooltip = (segment: WaffleSegmentInfo) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: '0.6875rem', opacity: 0.8 }}>{segment.label}</span>
        <strong>{formatNumber(segment.value)} visits per 100</strong>
    </div>
);

const code = `<WaffleChart
    data={traffic}
    activeId={focused}
    onSegmentHover={setHovered}
    onSegmentClick={setSelected}
    renderTooltip={(segment) => <strong>{segment.label}: {segment.percent}%</strong>}
/>`;

const Interactive: React.FC = () => {
    const [hovered, setHovered] = useState<WaffleSegmentInfo | null>(null);
    const [selected, setSelected] = useState<WaffleSegmentInfo | null>(null);
    const [focused, setFocused] = useState<string>(noneValue);

    const handleHover = useCallback((segment: WaffleSegmentInfo | null) => setHovered(segment), []);
    const handleClick = useCallback((segment: WaffleSegmentInfo) => setSelected(segment), []);
    const activeId = useMemo(() => (focused === noneValue ? undefined : focused), [focused]);

    return (
        <>
            <ComponentDemo
                title="Tooltips, Events & Keyboard"
                description="Tab to the chart, then use the arrow keys, Home and End to move between segments. Enter or Space selects. Escape clears."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Highlight</span>
                        <SelectButton items={focusItems} value={focused} onChange={(event) => setFocused(event.value as string)} ariaLabel="Highlighted segment" />
                    </div>
                    <WaffleChart
                        title="Traffic sources"
                        data={trafficSources}
                        legend="right"
                        activeId={activeId}
                        onSegmentHover={handleHover}
                        onSegmentClick={handleClick}
                        renderTooltip={renderTooltip}
                        cellSize={22}
                        valueLabel="Traffic"
                    />
                    <div style={readoutStyle}>
                        <div>Hovered: {hovered ? `${hovered.label} (${hovered.cells} cells)` : 'nothing'}</div>
                        <div aria-live="polite">Selected: {selected ? `${selected.label}, ${formatDecimal(selected.percent, 1)}%` : 'click a cell to select its segment'}</div>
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
