import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapColorMode, TreemapColorScale, TreemapColorScheme, TreemapLegendPosition } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { colorModeOptions, formatBillions, formatSignedPercent, marketSectors, schemesByMode } from './treemap-story-data';

const scaleOptions: { label: string; value: TreemapColorScale }[] = [
    { label: 'Linear', value: 'linear' },
    { label: 'Square root', value: 'sqrt' },
    { label: 'Log', value: 'log' },
];

const legendOptions: { label: string; value: TreemapLegendPosition }[] = [
    { label: 'Bottom', value: 'bottom' },
    { label: 'Top', value: 'top' },
    { label: 'Right', value: 'right' },
];

const ColorModes: React.FC = () => {
    const [mode, setMode] = useState<TreemapColorMode>('diverging');
    const [scheme, setScheme] = useState<TreemapColorScheme>('red-green');
    const [scale, setScale] = useState<TreemapColorScale>('linear');
    const [legendPosition, setLegendPosition] = useState<TreemapLegendPosition>('bottom');

    const changeMode = (next: TreemapColorMode) => {
        setMode(next);
        setScheme(schemesByMode[next][0].value);
    };

    const usesScale = mode === 'value' || mode === 'diverging';

    const code = `<Treemap
    data={sectors}
    colorMode="${mode}"
    colorScheme="${scheme}"${usesScale ? `\n    colorScale="${scale}"` : ''}
    legend
    legendPosition="${legendPosition}"
    valueLabel="Market cap"
    colorValueLabel="Today"
    formatValue={(v) => \`$\${v}B\`}
    formatColorValue={(v) => \`\${v > 0 ? '+' : ''}\${v.toFixed(1)}%\`}
/>`;

    return (
        <>
            <ComponentDemo
                title="Market map"
                description="Tile size shows market cap and color shows today's change. Diverging mode centers the scale on colorMidpoint; value mode maps colorValue (or value) onto a sequential scale. Hover a legend swatch to highlight its branch."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Mode</span>
                        <SelectButton items={colorModeOptions} value={mode} onChange={(event) => changeMode(event.value as TreemapColorMode)} ariaLabel="Color mode" />
                    </div>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Scheme</span>
                        <SelectButton items={schemesByMode[mode]} value={scheme} onChange={(event) => setScheme(event.value as TreemapColorScheme)} ariaLabel="Color scheme" />
                    </div>
                    {usesScale && (
                        <div style={rowStyle}>
                            <span style={rowLabelStyle}>Scale</span>
                            <SelectButton items={scaleOptions} value={scale} onChange={(event) => setScale(event.value as TreemapColorScale)} ariaLabel="Color scale" />
                        </div>
                    )}
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Legend</span>
                        <SelectButton
                            items={legendOptions}
                            value={legendPosition}
                            onChange={(event) => setLegendPosition(event.value as TreemapLegendPosition)}
                            ariaLabel="Legend position"
                        />
                    </div>
                    <Treemap
                        data={marketSectors}
                        colorMode={mode}
                        colorScheme={scheme}
                        colorScale={scale}
                        legend
                        legendPosition={legendPosition}
                        height={420}
                        valueLabel="Market cap"
                        colorValueLabel="Today"
                        formatValue={formatBillions}
                        formatColorValue={formatSignedPercent}
                        rootLabel="Market"
                        appearance="bordered"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ColorModes;
