import React, { useMemo, useState } from 'react';

import { InputSwitch, RadarChart, SelectButton, Slider } from '../../../components';
import type {
    RadarChartCurve,
    RadarChartGridShape,
    RadarChartGridStyle,
    RadarChartLegendPosition,
    RadarChartLineStyle,
    RadarChartMarkerShape,
    RadarChartMarkerVisibility,
    RadarChartTooltipMode,
} from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { productData, productSeries } from './radar-chart-story-data';

const shapeItems = [
    { value: 'polygon', label: 'Polygon' },
    { value: 'circle', label: 'Circle' },
];
const curveItems = [
    { value: 'linear', label: 'Linear' },
    { value: 'smooth', label: 'Smooth' },
];
const lineStyleItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const gridStyleItems = lineStyleItems;
const markerItems = [
    { value: 'always', label: 'Always' },
    { value: 'hover', label: 'Hover' },
    { value: 'never', label: 'Never' },
];
const markerShapeItems = [
    { value: 'circle', label: 'Circle' },
    { value: 'square', label: 'Square' },
    { value: 'diamond', label: 'Diamond' },
    { value: 'triangle', label: 'Triangle' },
];
const tooltipItems = [
    { value: 'axis', label: 'Axis' },
    { value: 'point', label: 'Point' },
    { value: 'none', label: 'None' },
];
const legendItems = [
    { value: 'bottom', label: 'Bottom' },
    { value: 'top', label: 'Top' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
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
const targetRings = [{ value: 7, label: 'Target', color: 'success' }];
const noRings: { value: number }[] = [];

const Playground: React.FC = () => {
    const [shape, setShape] = useState<RadarChartGridShape>('polygon');
    const [curve, setCurve] = useState<RadarChartCurve>('linear');
    const [lineStyle, setLineStyle] = useState<RadarChartLineStyle>('solid');
    const [gridStyle, setGridStyle] = useState<RadarChartGridStyle>('solid');
    const [markers, setMarkers] = useState<RadarChartMarkerVisibility>('always');
    const [markerShape, setMarkerShape] = useState<RadarChartMarkerShape>('circle');
    const [tooltipMode, setTooltipMode] = useState<RadarChartTooltipMode>('axis');
    const [legendPosition, setLegendPosition] = useState<RadarChartLegendPosition>('bottom');
    const [fillOpacity, setFillOpacity] = useState(0.2);
    const [lineWidth, setLineWidth] = useState(2);
    const [markerSize, setMarkerSize] = useState(6);
    const [tickCount, setTickCount] = useState(5);
    const [startAngle, setStartAngle] = useState(0);
    const [height, setHeight] = useState(360);
    const [duration, setDuration] = useState(700);
    const [fill, setFill] = useState(true);
    const [spokes, setSpokes] = useState(true);
    const [grid, setGrid] = useState(true);
    const [ticks, setTicks] = useState(true);
    const [valueLabels, setValueLabels] = useState(false);
    const [target, setTarget] = useState(false);
    const [legend, setLegend] = useState(true);
    const [followPointer, setFollowPointer] = useState(false);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const attrs = [
            'max={10}',
            shape !== 'polygon' && `shape="${shape}"`,
            curve !== 'linear' && `curve="${curve}"`,
            startAngle !== 0 && `startAngle={${startAngle}}`,
            tickCount !== 4 && `tickCount={${tickCount}}`,
            !grid && 'showGrid={false}',
            grid && gridStyle !== 'solid' && `gridStyle="${gridStyle}"`,
            !spokes && 'showSpokes={false}',
            !ticks && 'showTickLabels={false}',
            !fill && 'fill={false}',
            fill && fillOpacity !== 0.2 && `fillOpacity={${formatDecimal(fillOpacity)}}`,
            lineWidth !== 2 && `lineWidth={${formatDecimal(lineWidth)}}`,
            lineStyle !== 'solid' && `lineStyle="${lineStyle}"`,
            markers !== 'always' && `markers="${markers}"`,
            markerShape !== 'circle' && `markerShape="${markerShape}"`,
            markerSize !== 6 && `markerSize={${markerSize}}`,
            valueLabels && 'valueLabels',
            target && 'referenceRings={[{ value: 7, label: \'Target\', color: \'success\' }]}',
            tooltipMode !== 'axis' && `tooltipMode="${tooltipMode}"`,
            followPointer && 'tooltipFollowPointer',
            !legend && 'showLegend={false}',
            legend && legendPosition !== 'bottom' && `legendPosition="${legendPosition}"`,
            height !== 320 && `height={${height}}`,
            !animate && 'animate={false}',
            animate && duration !== 700 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        return `<RadarChart\n    data={ratings}\n    series={products}\n    ${attrs.join('\n    ')}\n/>`;
    }, [
        shape,
        curve,
        startAngle,
        tickCount,
        grid,
        gridStyle,
        spokes,
        ticks,
        fill,
        fillOpacity,
        lineWidth,
        lineStyle,
        markers,
        markerShape,
        markerSize,
        valueLabels,
        target,
        tooltipMode,
        followPointer,
        legend,
        legendPosition,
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
            <ComponentDemo title="Playground" description="Combine grid shapes, curves, fills, markers, value labels, reference rings, tooltips, legends and animation.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        {select('Grid shape', shapeItems, shape, (next) => setShape(next as RadarChartGridShape))}
                        {select('Curve', curveItems, curve, (next) => setCurve(next as RadarChartCurve))}
                        {select('Line style', lineStyleItems, lineStyle, (next) => setLineStyle(next as RadarChartLineStyle))}
                        {select('Grid style', gridStyleItems, gridStyle, (next) => setGridStyle(next as RadarChartGridStyle))}
                        {select('Markers', markerItems, markers, (next) => setMarkers(next as RadarChartMarkerVisibility))}
                        {select('Marker shape', markerShapeItems, markerShape, (next) => setMarkerShape(next as RadarChartMarkerShape))}
                        {select('Tooltip', tooltipItems, tooltipMode, (next) => setTooltipMode(next as RadarChartTooltipMode))}
                        {select('Legend', legendItems, legendPosition, (next) => setLegendPosition(next as RadarChartLegendPosition))}
                        {slider('Fill opacity', formatDecimal(fillOpacity), fillOpacity, 0, 1, 0.05, setFillOpacity, false)}
                        {slider('Line width', `${formatDecimal(lineWidth)}px`, lineWidth, 0, 6, 0.5, setLineWidth, false)}
                        {slider('Marker size', `${markerSize}px`, markerSize, 2, 14, 1, setMarkerSize, true)}
                        {slider('Rings', String(tickCount), tickCount, 1, 10, 1, setTickCount, true)}
                        {slider('Start angle', `${startAngle}°`, startAngle, -180, 180, 15, setStartAngle, true)}
                        {slider('Height', `${height}px`, height, 200, 520, 20, setHeight, true)}
                        {slider('Animation', `${duration}ms`, duration, 100, 2400, 100, setDuration, true)}
                        <div style={switchGridStyle}>
                            <InputSwitch checked={fill} onChange={(event) => setFill(event.value)} label="Fill" />
                            <InputSwitch checked={grid} onChange={(event) => setGrid(event.value)} label="Grid" />
                            <InputSwitch checked={spokes} onChange={(event) => setSpokes(event.value)} label="Spokes" />
                            <InputSwitch checked={ticks} onChange={(event) => setTicks(event.value)} label="Tick labels" />
                            <InputSwitch checked={valueLabels} onChange={(event) => setValueLabels(event.value)} label="Value labels" />
                            <InputSwitch checked={target} onChange={(event) => setTarget(event.value)} label="Target ring" />
                            <InputSwitch checked={legend} onChange={(event) => setLegend(event.value)} label="Legend" />
                            <InputSwitch checked={followPointer} onChange={(event) => setFollowPointer(event.value)} label="Follow pointer" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <RadarChart
                            key={animate ? 'animated' : 'static'}
                            data={productData}
                            series={productSeries}
                            max={10}
                            shape={shape}
                            curve={curve}
                            startAngle={startAngle}
                            tickCount={tickCount}
                            showGrid={grid}
                            gridStyle={gridStyle}
                            showSpokes={spokes}
                            showTickLabels={ticks}
                            fill={fill}
                            fillOpacity={fillOpacity}
                            lineWidth={lineWidth}
                            lineStyle={lineStyle}
                            markers={markers}
                            markerShape={markerShape}
                            markerSize={markerSize}
                            valueLabels={valueLabels}
                            referenceRings={target ? targetRings : noRings}
                            tooltipMode={tooltipMode}
                            tooltipFollowPointer={followPointer}
                            showLegend={legend}
                            legendPosition={legendPosition}
                            height={height}
                            animate={animate}
                            animationDuration={duration}
                            ariaLabel="Product ratings compared with two competitors"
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
