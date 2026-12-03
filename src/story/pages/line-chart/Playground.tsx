import React, { useMemo, useState } from 'react';

import { LineChart } from '../../../charts';
import type { LineChartAreaFill, LineChartCrosshair, LineChartCurve, LineChartGridStyle, LineChartLegendAlign, LineChartLegendPosition, LineChartLineStyle, LineChartMarkerShape, LineChartMarkerVisibility, LineChartMode, LineChartTooltipMode, LineChartValueLabels } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { trafficData, trafficSeries } from './line-chart-story-data';

const modeItems = [
    { value: 'normal', label: 'Normal' },
    { value: 'stacked', label: 'Stacked' },
    { value: 'percent', label: '100%' },
];
const curveItems = [
    { value: 'linear', label: 'Linear' },
    { value: 'smooth', label: 'Smooth' },
    { value: 'step', label: 'Step' },
    { value: 'step-after', label: 'Step after' },
];
const lineStyleItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const markerItems = [
    { value: 'auto', label: 'Auto' },
    { value: 'always', label: 'Always' },
    { value: 'hover', label: 'Hover' },
    { value: 'never', label: 'Never' },
];
const shapeItems = [
    { value: 'circle', label: 'Circle' },
    { value: 'square', label: 'Square' },
    { value: 'diamond', label: 'Diamond' },
    { value: 'triangle', label: 'Triangle' },
];
const tooltipItems = [
    { value: 'index', label: 'Index' },
    { value: 'nearest', label: 'Nearest' },
    { value: 'none', label: 'None' },
];
const crosshairItems = [
    { value: 'x', label: 'X' },
    { value: 'xy', label: 'X + Y' },
    { value: 'none', label: 'None' },
];
const legendItems = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
];
const legendAlignItems = [
    { value: 'start', label: 'Start' },
    { value: 'center', label: 'Center' },
    { value: 'end', label: 'End' },
];
const labelItems = [
    { value: 'none', label: 'None' },
    { value: 'last', label: 'Last' },
    { value: 'extremes', label: 'Min/max' },
    { value: 'all', label: 'All' },
];
const gridItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const fillItems = [
    { value: 'gradient', label: 'Gradient' },
    { value: 'solid', label: 'Solid' },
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
const chartBoxStyle: React.CSSProperties = { width: '100%', maxWidth: 860 };

const Playground: React.FC = () => {
    const [mode, setMode] = useState<LineChartMode>('normal');
    const [curve, setCurve] = useState<LineChartCurve>('smooth');
    const [lineStyle, setLineStyle] = useState<LineChartLineStyle>('solid');
    const [markers, setMarkers] = useState<LineChartMarkerVisibility>('auto');
    const [markerShape, setMarkerShape] = useState<LineChartMarkerShape>('circle');
    const [tooltipMode, setTooltipMode] = useState<LineChartTooltipMode>('index');
    const [crosshair, setCrosshair] = useState<LineChartCrosshair>('x');
    const [legendPosition, setLegendPosition] = useState<LineChartLegendPosition>('top');
    const [legendAlign, setLegendAlign] = useState<LineChartLegendAlign>('start');
    const [valueLabels, setValueLabels] = useState<LineChartValueLabels>('none');
    const [gridStyle, setGridStyle] = useState<LineChartGridStyle>('solid');
    const [areaFill, setAreaFill] = useState<LineChartAreaFill>('gradient');
    const [lineWidth, setLineWidth] = useState(2);
    const [markerSize, setMarkerSize] = useState(6);
    const [areaOpacity, setAreaOpacity] = useState(0.2);
    const [height, setHeight] = useState(320);
    const [duration, setDuration] = useState(900);
    const [area, setArea] = useState(false);
    const [endLabels, setEndLabels] = useState(false);
    const [xGrid, setXGrid] = useState(false);
    const [zoomable, setZoomable] = useState(true);
    const [navigator, setNavigator] = useState(false);
    const [yAxis, setYAxis] = useState(true);
    const [xAxis, setXAxis] = useState(true);
    const [logScale, setLogScale] = useState(false);
    const [dim, setDim] = useState(true);
    const [followPointer, setFollowPointer] = useState(false);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const attrs = [
            mode !== 'normal' && `mode="${mode}"`,
            curve !== 'linear' && `curve="${curve}"`,
            lineStyle !== 'solid' && `lineStyle="${lineStyle}"`,
            lineWidth !== 2 && `lineWidth={${lineWidth}}`,
            area && 'area',
            area && areaFill !== 'gradient' && `areaFill="${areaFill}"`,
            area && areaOpacity !== 0.2 && `areaOpacity={${formatDecimal(areaOpacity)}}`,
            markers !== 'auto' && `markers="${markers}"`,
            markerShape !== 'circle' && `markerShape="${markerShape}"`,
            markerSize !== 6 && `markerSize={${markerSize}}`,
            logScale && 'yScale="log"',
            valueLabels !== 'none' && `valueLabels="${valueLabels}"`,
            endLabels && 'endLabels',
            gridStyle !== 'solid' && `gridStyle="${gridStyle}"`,
            xGrid && 'showXGrid',
            !yAxis && 'showYAxis={false}',
            !xAxis && 'showXAxis={false}',
            tooltipMode !== 'index' && `tooltipMode="${tooltipMode}"`,
            crosshair !== 'x' && `crosshair="${crosshair}"`,
            followPointer && 'tooltipFollowPointer',
            !dim && 'dimOnHover={false}',
            legendPosition !== 'top' && `legendPosition="${legendPosition}"`,
            legendAlign !== 'start' && `legendAlign="${legendAlign}"`,
            zoomable && 'zoomable',
            navigator && 'showNavigator',
            height !== 280 && `height={${height}}`,
            !animate && 'animate={false}',
            animate && duration !== 900 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        return `<LineChart\n    data={visits}\n    series={[\n        { key: 'organic', label: 'Organic' },\n        { key: 'paid', label: 'Paid' },\n        { key: 'referral', label: 'Referral' },\n    ]}\n    ${attrs.join('\n    ')}\n/>`;
    }, [
        mode,
        curve,
        lineStyle,
        lineWidth,
        area,
        areaFill,
        areaOpacity,
        markers,
        markerShape,
        markerSize,
        logScale,
        valueLabels,
        endLabels,
        gridStyle,
        xGrid,
        yAxis,
        xAxis,
        tooltipMode,
        crosshair,
        followPointer,
        dim,
        legendPosition,
        legendAlign,
        zoomable,
        navigator,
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

    return (
        <>
            <ComponentDemo title="Playground" description="Combine modes, curves, line and marker styles, areas, labels, axes, tooltips, crosshairs, zoom and the navigator.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        {select('Mode', modeItems, mode, (next) => setMode(next as LineChartMode))}
                        {select('Curve', curveItems, curve, (next) => setCurve(next as LineChartCurve))}
                        {select('Line style', lineStyleItems, lineStyle, (next) => setLineStyle(next as LineChartLineStyle))}
                        {select('Markers', markerItems, markers, (next) => setMarkers(next as LineChartMarkerVisibility))}
                        {select('Marker shape', shapeItems, markerShape, (next) => setMarkerShape(next as LineChartMarkerShape))}
                        {select('Tooltip', tooltipItems, tooltipMode, (next) => setTooltipMode(next as LineChartTooltipMode))}
                        {select('Crosshair', crosshairItems, crosshair, (next) => setCrosshair(next as LineChartCrosshair))}
                        {select('Legend', legendItems, legendPosition, (next) => setLegendPosition(next as LineChartLegendPosition))}
                        {select('Legend align', legendAlignItems, legendAlign, (next) => setLegendAlign(next as LineChartLegendAlign))}
                        {select('Value labels', labelItems, valueLabels, (next) => setValueLabels(next as LineChartValueLabels))}
                        {select('Grid', gridItems, gridStyle, (next) => setGridStyle(next as LineChartGridStyle))}
                        {select('Area fill', fillItems, areaFill, (next) => setAreaFill(next as LineChartAreaFill))}
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Line width · {lineWidth}px</span>
                            <Slider value={lineWidth} min={1} max={6} step={1} snap valueFormat={formatDecimal} onChange={(value) => setLineWidth(roundValue(value as number, 0))} ariaLabel="Line width" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Marker size · {markerSize}px</span>
                            <Slider value={markerSize} min={3} max={14} step={1} snap valueFormat={formatDecimal} onChange={(value) => setMarkerSize(roundValue(value as number, 0))} ariaLabel="Marker size" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Area opacity · {formatDecimal(areaOpacity)}</span>
                            <Slider value={areaOpacity} min={0.05} max={0.6} step={0.05} valueFormat={formatDecimal} onChange={(value) => setAreaOpacity(roundValue(value as number))} ariaLabel="Area opacity" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Height · {height}px</span>
                            <Slider value={height} min={180} max={480} step={20} snap valueFormat={formatDecimal} onChange={(value) => setHeight(roundValue(value as number, 0))} ariaLabel="Chart height" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Animation · {duration}ms</span>
                            <Slider value={duration} min={100} max={2400} step={100} snap valueFormat={formatDecimal} onChange={(value) => setDuration(roundValue(value as number, 0))} ariaLabel="Animation duration" />
                        </div>
                        <div style={switchGridStyle}>
                            <InputSwitch checked={area} onChange={(event) => setArea(event.value)} label="Area" />
                            <InputSwitch checked={endLabels} onChange={(event) => setEndLabels(event.value)} label="End labels" />
                            <InputSwitch checked={xGrid} onChange={(event) => setXGrid(event.value)} label="X grid" />
                            <InputSwitch checked={zoomable} onChange={(event) => setZoomable(event.value)} label="Zoomable" />
                            <InputSwitch checked={navigator} onChange={(event) => setNavigator(event.value)} label="Navigator" />
                            <InputSwitch checked={logScale} onChange={(event) => setLogScale(event.value)} label="Log scale" />
                            <InputSwitch checked={yAxis} onChange={(event) => setYAxis(event.value)} label="Value axis" />
                            <InputSwitch checked={xAxis} onChange={(event) => setXAxis(event.value)} label="X axis" />
                            <InputSwitch checked={dim} onChange={(event) => setDim(event.value)} label="Dim on hover" />
                            <InputSwitch checked={followPointer} onChange={(event) => setFollowPointer(event.value)} label="Follow pointer" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <LineChart
                            key={animate ? 'animated' : 'static'}
                            data={trafficData}
                            series={trafficSeries}
                            mode={mode}
                            curve={curve}
                            lineStyle={lineStyle}
                            lineWidth={lineWidth}
                            area={area}
                            areaFill={areaFill}
                            areaOpacity={areaOpacity}
                            markers={markers}
                            markerShape={markerShape}
                            markerSize={markerSize}
                            yScale={logScale ? 'log' : 'linear'}
                            valueLabels={valueLabels}
                            endLabels={endLabels}
                            gridStyle={gridStyle}
                            showXGrid={xGrid}
                            showYAxis={yAxis}
                            showXAxis={xAxis}
                            tooltipMode={tooltipMode}
                            crosshair={crosshair}
                            tooltipFollowPointer={followPointer}
                            dimOnHover={dim}
                            legendPosition={legendPosition}
                            legendAlign={legendAlign}
                            zoomable={zoomable}
                            showNavigator={navigator}
                            height={height}
                            animate={animate}
                            animationDuration={duration}
                            ariaLabel="Monthly visits by channel"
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
