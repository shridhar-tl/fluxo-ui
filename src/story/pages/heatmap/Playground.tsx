import React, { useMemo, useState } from 'react';

import { Heatmap } from '../../../charts';
import type { HeatmapCellShape, HeatmapCellStyle, HeatmapHighlight, HeatmapLegendMode, HeatmapLegendPosition, HeatmapScheme } from '../../../charts';
import { Dropdown, InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { hours, schemeGallery, weekdays, weeklyActivity } from './heatmap-story-data';

const schemeOptions = schemeGallery.map((s) => ({ value: s.scheme, label: s.title }));
const styleItems = [
    { value: 'fill', label: 'Fill' },
    { value: 'bubble', label: 'Bubble' },
];
const shapeItems = [
    { value: 'square', label: 'Square' },
    { value: 'rounded', label: 'Rounded' },
    { value: 'circle', label: 'Circle' },
];
const legendItems = [
    { value: 'gradient', label: 'Gradient' },
    { value: 'steps', label: 'Steps' },
    { value: 'none', label: 'None' },
];
const legendPositionItems = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'right', label: 'Right' },
];
const highlightItems = [
    { value: 'cell', label: 'Cell' },
    { value: 'crosshair', label: 'Crosshair' },
    { value: 'none', label: 'None' },
];

const controlGridStyle: React.CSSProperties = {
    ...panelStyle,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '1rem 1.5rem',
    width: '100%',
};

const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem' };

const Playground: React.FC = () => {
    const [scheme, setScheme] = useState<HeatmapScheme>('primary');
    const [cellStyle, setCellStyle] = useState<HeatmapCellStyle>('fill');
    const [cellShape, setCellShape] = useState<HeatmapCellShape>('rounded');
    const [legend, setLegend] = useState<HeatmapLegendMode>('gradient');
    const [legendPosition, setLegendPosition] = useState<HeatmapLegendPosition>('bottom');
    const [highlight, setHighlight] = useState<HeatmapHighlight>('cell');
    const [steps, setSteps] = useState(0);
    const [gap, setGap] = useState(2);
    const [showValues, setShowValues] = useState(false);
    const [reverse, setReverse] = useState(false);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const lines = [
            `scheme="${scheme}"`,
            cellStyle !== 'fill' && `cellStyle="${cellStyle}"`,
            cellShape !== 'rounded' && `cellShape="${cellShape}"`,
            legend !== 'gradient' && `legend="${legend}"`,
            legendPosition !== 'bottom' && `legendPosition="${legendPosition}"`,
            highlight !== 'cell' && `highlight="${highlight}"`,
            steps > 0 && `steps={${steps}}`,
            gap !== 2 && `cellGap={${gap}}`,
            showValues && 'showValues',
            reverse && 'reverse',
            !animate && 'animate={false}',
        ].filter(Boolean);
        return `<Heatmap\n    data={activity}\n    xLabels={hours}\n    yLabels={weekdays}\n    ${lines.join('\n    ')}\n/>`;
    }, [scheme, cellStyle, cellShape, legend, legendPosition, highlight, steps, gap, showValues, reverse, animate]);

    return (
        <>
            <ComponentDemo title="Playground" description="Combine schemes, cell styles, shapes, discrete steps, legends and hover modes.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Scheme</span>
                            <Dropdown options={schemeOptions} value={scheme} onChange={(event) => setScheme(event.value as HeatmapScheme)} ariaLabel="Color scheme" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Cell style</span>
                            <SelectButton items={styleItems} value={cellStyle} onChange={(event) => setCellStyle(event.value as HeatmapCellStyle)} ariaLabel="Cell style" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Shape</span>
                            <SelectButton items={shapeItems} value={cellShape} onChange={(event) => setCellShape(event.value as HeatmapCellShape)} ariaLabel="Cell shape" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Legend</span>
                            <SelectButton items={legendItems} value={legend} onChange={(event) => setLegend(event.value as HeatmapLegendMode)} ariaLabel="Legend style" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Legend position</span>
                            <SelectButton
                                items={legendPositionItems}
                                value={legendPosition}
                                onChange={(event) => setLegendPosition(event.value as HeatmapLegendPosition)}
                                ariaLabel="Legend position"
                            />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Hover</span>
                            <SelectButton items={highlightItems} value={highlight} onChange={(event) => setHighlight(event.value as HeatmapHighlight)} ariaLabel="Hover highlight" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Steps · {steps === 0 ? 'continuous' : steps}</span>
                            <Slider value={steps} min={0} max={9} step={1} snap valueFormat={formatDecimal} onChange={(value) => setSteps(roundValue(value as number, 0))} ariaLabel="Discrete steps" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Gap · {gap}px</span>
                            <Slider value={gap} min={0} max={8} step={1} snap valueFormat={formatDecimal} onChange={(value) => setGap(roundValue(value as number, 0))} ariaLabel="Cell gap" />
                        </div>
                        <div style={{ ...rowStyle, gap: '1.25rem' }}>
                            <InputSwitch checked={showValues} onChange={(event) => setShowValues(event.value)} label="Values" />
                            <InputSwitch checked={reverse} onChange={(event) => setReverse(event.value)} label="Reverse" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <Heatmap
                        key={animate ? 'animated' : 'static'}
                        data={weeklyActivity}
                        xLabels={hours}
                        yLabels={weekdays}
                        xLabelInterval={showValues ? 1 : 3}
                        minCellSize={showValues ? 26 : 14}
                        scheme={scheme}
                        cellStyle={cellStyle}
                        cellShape={cellShape}
                        legend={legend}
                        legendPosition={legendPosition}
                        highlight={highlight}
                        steps={steps || undefined}
                        cellGap={gap}
                        showValues={showValues}
                        reverse={reverse}
                        animate={animate}
                        valueLabel="sessions"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Playground;
