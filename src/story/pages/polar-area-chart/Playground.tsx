import React, { useMemo, useState } from 'react';

import { PolarAreaChart } from '../../../charts';
import type { PolarAreaChartGridStyle, PolarAreaChartLabelContent, PolarAreaChartLegendPosition, PolarAreaChartLegendValue, PolarAreaChartScale, PolarAreaChartSort } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { channelData } from './polar-area-chart-story-data';

const scaleItems = [
    { value: 'linear', label: 'Linear' },
    { value: 'sqrt', label: 'Area' },
];
const sortItems = [
    { value: 'none', label: 'None' },
    { value: 'ascending', label: 'Ascending' },
    { value: 'descending', label: 'Descending' },
];
const gridStyleItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const labelItems = [
    { value: 'value', label: 'Value' },
    { value: 'percent', label: 'Percent' },
    { value: 'label', label: 'Label' },
    { value: 'label-value', label: 'Both' },
];
const legendItems = [
    { value: 'bottom', label: 'Bottom' },
    { value: 'top', label: 'Top' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
];
const legendValueItems = [
    { value: 'none', label: 'None' },
    { value: 'value', label: 'Value' },
    { value: 'percent', label: 'Percent' },
];

const controlGridStyle: React.CSSProperties = {
    ...panelStyle,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1rem 1.5rem',
    width: '100%',
};
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem' };
const switchGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem 1rem', gridColumn: '1 / -1' };
const chartBoxStyle: React.CSSProperties = { width: '100%', maxWidth: 720 };
const targetRings = [{ value: 3000, label: 'Target', color: 'success' }];
const noRings: { value: number }[] = [];

const Playground: React.FC = () => {
    const [scale, setScale] = useState<PolarAreaChartScale>('linear');
    const [sort, setSort] = useState<PolarAreaChartSort>('none');
    const [gridStyle, setGridStyle] = useState<PolarAreaChartGridStyle>('solid');
    const [labelContent, setLabelContent] = useState<PolarAreaChartLabelContent>('value');
    const [legendPosition, setLegendPosition] = useState<PolarAreaChartLegendPosition>('bottom');
    const [legendValue, setLegendValue] = useState<PolarAreaChartLegendValue>('none');
    const [startAngle, setStartAngle] = useState(0);
    const [sweep, setSweep] = useState(360);
    const [innerRadius, setInnerRadius] = useState(0);
    const [padAngle, setPadAngle] = useState(0);
    const [cornerRadius, setCornerRadius] = useState(0);
    const [fillOpacity, setFillOpacity] = useState(0.75);
    const [tickCount, setTickCount] = useState(4);
    const [height, setHeight] = useState(360);
    const [duration, setDuration] = useState(700);
    const [grid, setGrid] = useState(true);
    const [spokes, setSpokes] = useState(false);
    const [ticks, setTicks] = useState(true);
    const [categoryLabels, setCategoryLabels] = useState(true);
    const [valueLabels, setValueLabels] = useState(false);
    const [target, setTarget] = useState(false);
    const [legend, setLegend] = useState(true);
    const [tooltip, setTooltip] = useState(true);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const attrs = [
            startAngle !== 0 && `startAngle={${startAngle}}`,
            sweep !== 360 && `endAngle={${startAngle + sweep}}`,
            innerRadius !== 0 && `innerRadius={${formatDecimal(innerRadius)}}`,
            padAngle !== 0 && `padAngle={${padAngle}}`,
            cornerRadius !== 0 && `cornerRadius={${cornerRadius}}`,
            scale !== 'linear' && `scale="${scale}"`,
            sort !== 'none' && `sort="${sort}"`,
            fillOpacity !== 0.75 && `fillOpacity={${formatDecimal(fillOpacity)}}`,
            tickCount !== 4 && `tickCount={${tickCount}}`,
            !grid && 'showGrid={false}',
            grid && gridStyle !== 'solid' && `gridStyle="${gridStyle}"`,
            spokes && 'showSpokes',
            !ticks && 'showTickLabels={false}',
            categoryLabels && 'showCategoryLabels',
            valueLabels && 'valueLabels',
            valueLabels && labelContent !== 'value' && `labelContent="${labelContent}"`,
            target && 'referenceRings={[{ value: 3000, label: \'Target\', color: \'success\' }]}',
            !tooltip && 'showTooltip={false}',
            !legend && 'showLegend={false}',
            legend && legendPosition !== 'bottom' && `legendPosition="${legendPosition}"`,
            legend && legendValue !== 'none' && `legendValue="${legendValue}"`,
            height !== 320 && `height={${height}}`,
            !animate && 'animate={false}',
            animate && duration !== 700 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        return `<PolarAreaChart\n    data={visits}${attrs.length ? `\n    ${attrs.join('\n    ')}` : ''}\n/>`;
    }, [
        startAngle,
        sweep,
        innerRadius,
        padAngle,
        cornerRadius,
        scale,
        sort,
        fillOpacity,
        tickCount,
        grid,
        gridStyle,
        spokes,
        ticks,
        categoryLabels,
        valueLabels,
        labelContent,
        target,
        tooltip,
        legend,
        legendPosition,
        legendValue,
        height,
        animate,
        duration,
    ]);

    const select = (label: string, items: { value: string; label: string }[], value: string, onChange: (next: string) => void) => (
        <div style={fieldStyle}>
            <span style={rowLabelStyle}>{label}</span>
            <SelectButton items={items} value={value} onChange={(event) => onChange(String(event.value))} ariaLabel={label} />
        </div>
    );

    const slider = (label: string, readout: string, value: number, min: number, max: number, step: number, onChange: (next: number) => void, whole: boolean) => (
        <div style={fieldStyle}>
            <span style={rowLabelStyle}>{`${label} · ${readout}`}</span>
            <Slider
                value={value}
                min={min}
                max={max}
                step={step}
                snap={whole}
                valueFormat={formatDecimal}
                onChange={(next) => onChange(roundValue(next as number, whole ? 0 : 2))}
                ariaLabel={label}
            />
        </div>
    );

    return (
        <>
            <ComponentDemo title="Playground" description="Combine angles, inner radius, gaps, rounded corners, scales, sorting, labels, reference rings, legends and animation.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        {select('Scale', scaleItems, scale, (next) => setScale(next as PolarAreaChartScale))}
                        {select('Sort', sortItems, sort, (next) => setSort(next as PolarAreaChartSort))}
                        {select('Grid style', gridStyleItems, gridStyle, (next) => setGridStyle(next as PolarAreaChartGridStyle))}
                        {select('Value label content', labelItems, labelContent, (next) => setLabelContent(next as PolarAreaChartLabelContent))}
                        {select('Legend', legendItems, legendPosition, (next) => setLegendPosition(next as PolarAreaChartLegendPosition))}
                        {select('Legend value', legendValueItems, legendValue, (next) => setLegendValue(next as PolarAreaChartLegendValue))}
                        {slider('Start angle', `${startAngle}°`, startAngle, -180, 180, 15, setStartAngle, true)}
                        {slider('Sweep', `${sweep}°`, sweep, 90, 360, 15, setSweep, true)}
                        {slider('Inner radius', formatDecimal(innerRadius), innerRadius, 0, 0.6, 0.05, setInnerRadius, false)}
                        {slider('Gap', `${padAngle}°`, padAngle, 0, 10, 1, setPadAngle, true)}
                        {slider('Corner radius', `${cornerRadius}px`, cornerRadius, 0, 16, 1, setCornerRadius, true)}
                        {slider('Fill opacity', formatDecimal(fillOpacity), fillOpacity, 0.2, 1, 0.05, setFillOpacity, false)}
                        {slider('Rings', String(tickCount), tickCount, 1, 10, 1, setTickCount, true)}
                        {slider('Height', `${height}px`, height, 200, 520, 20, setHeight, true)}
                        {slider('Animation', `${duration}ms`, duration, 100, 2400, 100, setDuration, true)}
                        <div style={switchGridStyle}>
                            <InputSwitch checked={grid} onChange={(event) => setGrid(event.value)} label="Grid" />
                            <InputSwitch checked={spokes} onChange={(event) => setSpokes(event.value)} label="Spokes" />
                            <InputSwitch checked={ticks} onChange={(event) => setTicks(event.value)} label="Tick labels" />
                            <InputSwitch checked={categoryLabels} onChange={(event) => setCategoryLabels(event.value)} label="Category labels" />
                            <InputSwitch checked={valueLabels} onChange={(event) => setValueLabels(event.value)} label="Value labels" />
                            <InputSwitch checked={target} onChange={(event) => setTarget(event.value)} label="Target ring" />
                            <InputSwitch checked={tooltip} onChange={(event) => setTooltip(event.value)} label="Tooltip" />
                            <InputSwitch checked={legend} onChange={(event) => setLegend(event.value)} label="Legend" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <PolarAreaChart
                            key={animate ? 'animated' : 'static'}
                            data={channelData}
                            startAngle={startAngle}
                            endAngle={startAngle + sweep}
                            innerRadius={innerRadius}
                            padAngle={padAngle}
                            cornerRadius={cornerRadius}
                            scale={scale}
                            sort={sort}
                            fillOpacity={fillOpacity}
                            tickCount={tickCount}
                            showGrid={grid}
                            gridStyle={gridStyle}
                            showSpokes={spokes}
                            showTickLabels={ticks}
                            showCategoryLabels={categoryLabels}
                            valueLabels={valueLabels}
                            labelContent={labelContent}
                            referenceRings={target ? targetRings : noRings}
                            showTooltip={tooltip}
                            showLegend={legend}
                            legendPosition={legendPosition}
                            legendValue={legendValue}
                            height={height}
                            animate={animate}
                            animationDuration={duration}
                            ariaLabel="Visits by channel"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Playground;
