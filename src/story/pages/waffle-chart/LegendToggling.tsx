import React, { useCallback, useState } from 'react';

import { WaffleChart } from '../../../charts';
import type { WaffleLegendPosition, WaffleLegendValue } from '../../../charts';
import { Button, SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { budgetSplit, currency, legendOptions } from './waffle-story-data';

const legendValueOptions: { label: string; value: WaffleLegendValue }[] = [
    { label: 'Percent', value: 'percent' },
    { label: 'Value', value: 'value' },
    { label: 'Both', value: 'value-percent' },
    { label: 'Cells', value: 'cells' },
    { label: 'None', value: 'none' },
];

const LegendToggling: React.FC = () => {
    const [position, setPosition] = useState<WaffleLegendPosition>('right');
    const [legendValue, setLegendValue] = useState<WaffleLegendValue>('value-percent');
    const [hidden, setHidden] = useState<string[]>([]);

    const handleHiddenChange = useCallback((ids: string[]) => setHidden(ids), []);
    const showAll = useCallback(() => setHidden([]), []);

    const hiddenLabels = budgetSplit.filter((segment) => segment.id && hidden.includes(segment.id)).map((segment) => segment.label);

    const code = `const [hidden, setHidden] = useState<string[]>([]);

<WaffleChart
    data={budget}
    legend="${position}"
    legendValue="${legendValue}"
    toggleable
    hiddenIds={hidden}
    onHiddenChange={setHidden}
    formatValue={(v) => \`$\${Math.round(v / 1000)}k\`}
/>`;

    return (
        <>
            <ComponentDemo
                title="Legend Placement & Toggling"
                description="Legend items become buttons with toggleable. Hidden segments are removed and the remaining segments fill the grid."
            >
                <div style={stackStyle}>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Legend</span>
                        <SelectButton items={legendOptions} value={position} onChange={(event) => setPosition(event.value as WaffleLegendPosition)} ariaLabel="Legend position" />
                    </div>
                    <div style={{ ...rowStyle, gap: '1rem' }}>
                        <span style={rowLabelStyle}>Shows</span>
                        <SelectButton
                            items={legendValueOptions}
                            value={legendValue}
                            onChange={(event) => setLegendValue(event.value as WaffleLegendValue)}
                            ariaLabel="Legend figures"
                        />
                    </div>
                    <WaffleChart
                        title="Annual budget"
                        headline="$900k"
                        data={budgetSplit}
                        legend={position}
                        legendValue={legendValue}
                        toggleable
                        hiddenIds={hidden}
                        onHiddenChange={handleHiddenChange}
                        formatValue={currency}
                        valueLabel="Budget"
                    />
                    <div style={{ ...readoutStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span aria-live="polite">{hiddenLabels.length ? `Hidden: ${hiddenLabels.join(', ')}` : 'All departments shown.'}</span>
                        <Button size="sm" variant="secondary" onClick={showAll} disabled={!hidden.length}>
                            Show all
                        </Button>
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LegendToggling;
