import React, { useMemo, useState } from 'react';

import { ScatterChart } from '../../../charts';
import type { ScatterChartGridStyle, ScatterChartLabelContent, ScatterChartLegendPosition, ScatterChartMarkerShape, ScatterChartReferenceLine, ScatterChartScale, ScatterChartSeries } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { bodySeries } from './scatter-chart-story-data';

const markerItems = [
    { value: 'circle', label: 'Circle' },
    { value: 'square', label: 'Square' },
    { value: 'diamond', label: 'Diamond' },
    { value: 'triangle', label: 'Triangle' },
    { value: 'cross', label: 'Cross' },
];
const scaleItems = [
    { value: 'linear', label: 'Linear' },
    { value: 'log', label: 'Log' },
];
const gridStyleItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const labelItems = [
    { value: 'y', label: 'Y' },
    { value: 'x', label: 'X' },
    { value: 'xy', label: 'Both' },
];
const legendItems = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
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
const chartBoxStyle: React.CSSProperties = { width: '100%', maxWidth: 760 };
const averageLine: ScatterChartReferenceLine[] = [{ value: 68, label: 'Average weight', color: 'warning' }];
const noLines: ScatterChartReferenceLine[] = [];

const withSizes = (series: ScatterChartSeries[]): ScatterChartSeries[] =>
    series.map((s) => ({ ...s, data: s.data.map((p) => ({ ...p, size: Math.round(((p.y ?? 60) / ((p.x ?? 160) / 100)) * 10) / 10 })) }));

const bubbleSeries = withSizes(bodySeries);

const Playground: React.FC = () => {
    const [marker, setMarker] = useState<ScatterChartMarkerShape>('circle');
    const [xScale, setXScale] = useState<ScatterChartScale>('linear');
    const [yScale, setYScale] = useState<ScatterChartScale>('linear');
    const [gridStyle, setGridStyle] = useState<ScatterChartGridStyle>('solid');
    const [labelContent, setLabelContent] = useState<ScatterChartLabelContent>('y');
    const [legendPosition, setLegendPosition] = useState<ScatterChartLegendPosition>('top');
    const [markerSize, setMarkerSize] = useState(5);
    const [fillOpacity, setFillOpacity] = useState(0.8);
    const [height, setHeight] = useState(340);
    const [duration, setDuration] = useState(700);
    const [bubbles, setBubbles] = useState(false);
    const [trend, setTrend] = useState(false);
    const [line, setLine] = useState(false);
    const [labels, setLabels] = useState(false);
    const [grid, setGrid] = useState(true);
    const [xGrid, setXGrid] = useState(true);
    const [reference, setReference] = useState(false);
    const [crosshair, setCrosshair] = useState(true);
    const [zoomable, setZoomable] = useState(true);
    const [tooltip, setTooltip] = useState(true);
    const [legend, setLegend] = useState(true);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const attrs = [
            'xAxisLabel="Height (cm)"',
            'yAxisLabel="Weight (kg)"',
            marker !== 'circle' && `marker="${marker}"`,
            !bubbles && markerSize !== 5 && `markerSize={${markerSize}}`,
            fillOpacity !== 0.8 && `fillOpacity={${formatDecimal(fillOpacity)}}`,
            bubbles && 'sizeLabel="BMI"',
            xScale !== 'linear' && `xScale="${xScale}"`,
            yScale !== 'linear' && `yScale="${yScale}"`,
            trend && 'trendline="linear"',
            line && 'showLine',
            labels && 'valueLabels',
            labels && `labelContent="${labelContent}"`,
            !grid && 'showGrid={false}',
            !xGrid && 'showXGrid={false}',
            (grid || xGrid) && gridStyle !== 'solid' && `gridStyle="${gridStyle}"`,
            reference && 'referenceLines={[{ value: 68, label: \'Average weight\', color: \'warning\' }]}',
            !crosshair && 'crosshair={false}',
            zoomable && 'zoomable',
            !tooltip && 'showTooltip={false}',
            !legend && 'showLegend={false}',
            legend && legendPosition !== 'top' && `legendPosition="${legendPosition}"`,
            height !== 300 && `height={${height}}`,
            !animate && 'animate={false}',
            animate && duration !== 700 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        return `<ScatterChart\n    series={series}\n    ${attrs.join('\n    ')}\n/>`;
    }, [
        marker,
        bubbles,
        markerSize,
        fillOpacity,
        xScale,
        yScale,
        trend,
        line,
        labels,
        labelContent,
        grid,
        xGrid,
        gridStyle,
        reference,
        crosshair,
        zoomable,
        tooltip,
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
            <ComponentDemo title="Playground" description="Combine markers, bubbles, scales, trend lines, connecting lines, labels, references, zooming, legends and animation.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        {select('Marker', markerItems, marker, (next) => setMarker(next as ScatterChartMarkerShape))}
                        {select('X scale', scaleItems, xScale, (next) => setXScale(next as ScatterChartScale))}
                        {select('Y scale', scaleItems, yScale, (next) => setYScale(next as ScatterChartScale))}
                        {select('Grid style', gridStyleItems, gridStyle, (next) => setGridStyle(next as ScatterChartGridStyle))}
                        {select('Label content', labelItems, labelContent, (next) => setLabelContent(next as ScatterChartLabelContent))}
                        {select('Legend', legendItems, legendPosition, (next) => setLegendPosition(next as ScatterChartLegendPosition))}
                        {slider('Marker size', `${markerSize}px`, markerSize, 2, 12, 1, setMarkerSize, true)}
                        {slider('Fill opacity', formatDecimal(fillOpacity), fillOpacity, 0.1, 1, 0.05, setFillOpacity, false)}
                        {slider('Height', `${height}px`, height, 200, 560, 20, setHeight, true)}
                        {slider('Animation', `${duration}ms`, duration, 100, 2400, 100, setDuration, true)}
                        <div style={switchGridStyle}>
                            <InputSwitch checked={bubbles} onChange={(event) => setBubbles(event.value)} label="Bubbles (size by BMI)" />
                            <InputSwitch checked={trend} onChange={(event) => setTrend(event.value)} label="Trend lines" />
                            <InputSwitch checked={line} onChange={(event) => setLine(event.value)} label="Connect points" />
                            <InputSwitch checked={labels} onChange={(event) => setLabels(event.value)} label="Point labels" />
                            <InputSwitch checked={grid} onChange={(event) => setGrid(event.value)} label="Horizontal grid" />
                            <InputSwitch checked={xGrid} onChange={(event) => setXGrid(event.value)} label="Vertical grid" />
                            <InputSwitch checked={reference} onChange={(event) => setReference(event.value)} label="Reference line" />
                            <InputSwitch checked={crosshair} onChange={(event) => setCrosshair(event.value)} label="Crosshair" />
                            <InputSwitch checked={zoomable} onChange={(event) => setZoomable(event.value)} label="Zoomable" />
                            <InputSwitch checked={tooltip} onChange={(event) => setTooltip(event.value)} label="Tooltip" />
                            <InputSwitch checked={legend} onChange={(event) => setLegend(event.value)} label="Legend" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <ScatterChart
                            key={animate ? 'animated' : 'static'}
                            series={bubbles ? bubbleSeries : bodySeries}
                            xAxisLabel="Height (cm)"
                            yAxisLabel="Weight (kg)"
                            marker={marker}
                            markerSize={markerSize}
                            fillOpacity={fillOpacity}
                            sizeLabel="BMI"
                            sizeMin={15}
                            sizeRange={[3, 14]}
                            xScale={xScale}
                            yScale={yScale}
                            trendline={trend ? 'linear' : 'none'}
                            showLine={line}
                            valueLabels={labels}
                            labelContent={labelContent}
                            showGrid={grid}
                            showXGrid={xGrid}
                            gridStyle={gridStyle}
                            referenceLines={reference ? averageLine : noLines}
                            crosshair={crosshair}
                            zoomable={zoomable}
                            showTooltip={tooltip}
                            showLegend={legend}
                            legendPosition={legendPosition}
                            height={height}
                            animate={animate}
                            animationDuration={duration}
                            ariaLabel="Height and weight"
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
