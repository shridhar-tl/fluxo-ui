import React, { useMemo, useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartBarFill, BarChartGridStyle, BarChartLegendAlign, BarChartLegendPosition, BarChartMode, BarChartOrientation, BarChartSeries, BarChartStackLabels, BarChartTooltipMode, BarChartTooltipSort, BarChartValueLabelPosition } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { channelData, channelSeries } from './bar-chart-story-data';

const orientationItems = [
    { value: 'vertical', label: 'Vertical' },
    { value: 'horizontal', label: 'Horizontal' },
];
const modeItems = [
    { value: 'grouped', label: 'Grouped' },
    { value: 'stacked', label: 'Stacked' },
    { value: 'percent', label: '100%' },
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
const fillItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'gradient', label: 'Gradient' },
];
const labelItems = [
    { value: 'outside', label: 'Outside' },
    { value: 'inside-end', label: 'End' },
    { value: 'center', label: 'Center' },
    { value: 'inside-start', label: 'Start' },
];
const stackLabelItems = [
    { value: 'total', label: 'Total' },
    { value: 'segments', label: 'Segments' },
    { value: 'both', label: 'Both' },
];
const gridItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
];
const tooltipItems = [
    { value: 'category', label: 'Category' },
    { value: 'bar', label: 'Bar' },
    { value: 'none', label: 'None' },
];
const sortItems = [
    { value: 'none', label: 'Series' },
    { value: 'descending', label: 'High first' },
    { value: 'ascending', label: 'Low first' },
];

const patterns = ['stripes', 'dots', 'crosshatch'] as const;
const conversionSeries: BarChartSeries = { key: 'conversion', label: 'Conversion', type: 'line', axis: 'secondary', curve: 'smooth', color: '#db2777', area: true };
const conversionValues = [3.1, 3.6, 4.2, 4.0];

const controlGridStyle: React.CSSProperties = {
    ...panelStyle,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1rem 1.5rem',
    width: '100%',
};
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem' };
const switchGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem 1rem', gridColumn: '1 / -1' };
const chartBoxStyle: React.CSSProperties = { width: '100%', maxWidth: 820 };

const formatPercentTick = (value: number) => `${formatDecimal(value)}%`;

const Playground: React.FC = () => {
    const [orientation, setOrientation] = useState<BarChartOrientation>('vertical');
    const [mode, setMode] = useState<BarChartMode>('grouped');
    const [legendPosition, setLegendPosition] = useState<BarChartLegendPosition>('top');
    const [legendAlign, setLegendAlign] = useState<BarChartLegendAlign>('start');
    const [barFill, setBarFill] = useState<BarChartBarFill>('solid');
    const [labelPosition, setLabelPosition] = useState<BarChartValueLabelPosition>('outside');
    const [stackLabels, setStackLabels] = useState<BarChartStackLabels>('total');
    const [gridStyle, setGridStyle] = useState<BarChartGridStyle>('solid');
    const [tooltipMode, setTooltipMode] = useState<BarChartTooltipMode>('category');
    const [tooltipSort, setTooltipSort] = useState<BarChartTooltipSort>('none');
    const [barRadius, setBarRadius] = useState(4);
    const [barGap, setBarGap] = useState(0.3);
    const [groupGap, setGroupGap] = useState(0.15);
    const [stackGap, setStackGap] = useState(0);
    const [maxBarSize, setMaxBarSize] = useState(0);
    const [duration, setDuration] = useState(600);
    const [showValues, setShowValues] = useState(true);
    const [withLine, setWithLine] = useState(true);
    const [withPatterns, setWithPatterns] = useState(false);
    const [tracks, setTracks] = useState(false);
    const [pill, setPill] = useState(false);
    const [reverse, setReverse] = useState(false);
    const [categoryGrid, setCategoryGrid] = useState(false);
    const [valueAxis, setValueAxis] = useState(true);
    const [categoryAxis, setCategoryAxis] = useState(true);
    const [dim, setDim] = useState(true);
    const [animate, setAnimate] = useState(true);
    const [axisFont, setAxisFont] = useState(10);
    const [followPointer, setFollowPointer] = useState(true);

    const series = useMemo<BarChartSeries[]>(() => {
        const bars = channelSeries.map((s, index) => (withPatterns ? { ...s, pattern: patterns[index % patterns.length] } : s));
        return withLine ? [...bars, conversionSeries] : bars;
    }, [withLine, withPatterns]);

    const data = useMemo(
        () => channelData.map((datum, index) => ({ ...datum, values: { ...datum.values, conversion: conversionValues[index] } })),
        [],
    );

    const code = useMemo(() => {
        const attrs = [
            orientation !== 'vertical' && `orientation="${orientation}"`,
            mode !== 'grouped' && `mode="${mode}"`,
            legendPosition !== 'top' && `legendPosition="${legendPosition}"`,
            legendAlign !== 'start' && `legendAlign="${legendAlign}"`,
            barFill !== 'solid' && `barFill="${barFill}"`,
            barRadius !== 4 && `barRadius={${barRadius}}`,
            pill && 'barRadiusPosition="both"',
            barGap !== 0.3 && `barGap={${formatDecimal(barGap)}}`,
            groupGap !== 0.15 && `groupGap={${formatDecimal(groupGap)}}`,
            stackGap > 0 && `stackGap={${stackGap}}`,
            maxBarSize > 0 && `maxBarSize={${maxBarSize}}`,
            tracks && 'showBarBackground',
            reverse && 'reverseCategories',
            showValues && 'showValues',
            showValues && mode === 'grouped' && labelPosition !== 'outside' && `valueLabelPosition="${labelPosition}"`,
            showValues && mode === 'stacked' && stackLabels !== 'total' && `stackLabels="${stackLabels}"`,
            gridStyle !== 'solid' && `gridStyle="${gridStyle}"`,
            categoryGrid && 'showCategoryGrid',
            !valueAxis && 'showValueAxis={false}',
            !categoryAxis && 'showCategoryAxis={false}',
            withLine && 'secondaryAxisLabel="Conversion"',
            withLine && 'formatSecondaryTick={(value) => `${value}%`}',
            tooltipMode !== 'category' && `tooltipMode="${tooltipMode}"`,
            tooltipSort !== 'none' && `tooltipSort="${tooltipSort}"`,
            axisFont !== 10 && `axisFontSize={${axisFont}}`,
            !followPointer && 'tooltipFollowPointer={false}',
            !dim && 'dimOnHover={false}',
            !animate && 'animate={false}',
            animate && duration !== 600 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        const seriesLines = series.map((s) => {
            const extra = [
                s.type === 'line' && 'type: \'line\'',
                s.axis && `axis: '${s.axis}'`,
                s.curve && `curve: '${s.curve}'`,
                s.area && 'area: true',
                s.color && `color: '${s.color}'`,
                s.pattern && `pattern: '${s.pattern}'`,
            ].filter(Boolean);
            return `        { key: '${s.key}', label: '${s.label}'${extra.length ? `, ${extra.join(', ')}` : ''} },`;
        });
        return `<BarChart\n    data={quarters}\n    series={[\n${seriesLines.join('\n')}\n    ]}\n    ${attrs.join('\n    ')}\n/>`;
    }, [
        orientation,
        mode,
        legendPosition,
        legendAlign,
        barFill,
        barRadius,
        pill,
        barGap,
        groupGap,
        stackGap,
        maxBarSize,
        tracks,
        reverse,
        showValues,
        labelPosition,
        stackLabels,
        gridStyle,
        categoryGrid,
        valueAxis,
        categoryAxis,
        withLine,
        tooltipMode,
        tooltipSort,
        axisFont,
        followPointer,
        dim,
        animate,
        duration,
        series,
    ]);

    return (
        <>
            <ComponentDemo title="Playground" description="Combine orientation, modes, bar shapes, fills, patterns, labels, axes, grids, combo lines, legends and tooltips.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Orientation</span>
                            <SelectButton items={orientationItems} value={orientation} onChange={(event) => setOrientation(event.value as BarChartOrientation)} ariaLabel="Orientation" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Mode</span>
                            <SelectButton items={modeItems} value={mode} onChange={(event) => setMode(event.value as BarChartMode)} ariaLabel="Mode" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Legend</span>
                            <SelectButton items={legendItems} value={legendPosition} onChange={(event) => setLegendPosition(event.value as BarChartLegendPosition)} ariaLabel="Legend position" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Legend align</span>
                            <SelectButton items={legendAlignItems} value={legendAlign} onChange={(event) => setLegendAlign(event.value as BarChartLegendAlign)} ariaLabel="Legend alignment" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Fill</span>
                            <SelectButton items={fillItems} value={barFill} onChange={(event) => setBarFill(event.value as BarChartBarFill)} ariaLabel="Bar fill" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Grouped labels</span>
                            <SelectButton items={labelItems} value={labelPosition} onChange={(event) => setLabelPosition(event.value as BarChartValueLabelPosition)} ariaLabel="Value label position" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Stack labels</span>
                            <SelectButton items={stackLabelItems} value={stackLabels} onChange={(event) => setStackLabels(event.value as BarChartStackLabels)} ariaLabel="Stack labels" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Grid</span>
                            <SelectButton items={gridItems} value={gridStyle} onChange={(event) => setGridStyle(event.value as BarChartGridStyle)} ariaLabel="Grid style" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Tooltip</span>
                            <SelectButton items={tooltipItems} value={tooltipMode} onChange={(event) => setTooltipMode(event.value as BarChartTooltipMode)} ariaLabel="Tooltip mode" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Tooltip order</span>
                            <SelectButton items={sortItems} value={tooltipSort} onChange={(event) => setTooltipSort(event.value as BarChartTooltipSort)} ariaLabel="Tooltip order" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Corner radius · {barRadius}px</span>
                            <Slider value={barRadius} min={0} max={16} step={1} snap valueFormat={formatDecimal} onChange={(value) => setBarRadius(roundValue(value as number, 0))} ariaLabel="Corner radius" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Category gap · {formatDecimal(barGap)}</span>
                            <Slider value={barGap} min={0} max={0.8} step={0.05} valueFormat={formatDecimal} onChange={(value) => setBarGap(roundValue(value as number))} ariaLabel="Category gap" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Bar gap · {formatDecimal(groupGap)}</span>
                            <Slider value={groupGap} min={0} max={0.5} step={0.05} valueFormat={formatDecimal} onChange={(value) => setGroupGap(roundValue(value as number))} ariaLabel="Bar gap" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Stack gap · {stackGap}px</span>
                            <Slider value={stackGap} min={0} max={6} step={1} snap valueFormat={formatDecimal} onChange={(value) => setStackGap(roundValue(value as number, 0))} ariaLabel="Stack gap" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Max bar size · {maxBarSize === 0 ? 'auto' : `${maxBarSize}px`}</span>
                            <Slider value={maxBarSize} min={0} max={80} step={4} snap valueFormat={formatDecimal} onChange={(value) => setMaxBarSize(roundValue(value as number, 0))} ariaLabel="Maximum bar size" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Animation · {duration}ms</span>
                            <Slider value={duration} min={100} max={2000} step={100} snap valueFormat={formatDecimal} onChange={(value) => setDuration(roundValue(value as number, 0))} ariaLabel="Animation duration" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Axis font · {axisFont}px</span>
                            <Slider value={axisFont} min={8} max={14} step={1} snap valueFormat={formatDecimal} onChange={(value) => setAxisFont(roundValue(value as number, 0))} ariaLabel="Axis font size" />
                        </div>
                        <div style={switchGridStyle}>
                            <InputSwitch checked={showValues} onChange={(event) => setShowValues(event.value)} label="Values" />
                            <InputSwitch checked={withLine} onChange={(event) => setWithLine(event.value)} label="Line series" />
                            <InputSwitch checked={withPatterns} onChange={(event) => setWithPatterns(event.value)} label="Patterns" />
                            <InputSwitch checked={tracks} onChange={(event) => setTracks(event.value)} label="Tracks" />
                            <InputSwitch checked={pill} onChange={(event) => setPill(event.value)} label="Round both ends" />
                            <InputSwitch checked={reverse} onChange={(event) => setReverse(event.value)} label="Reverse" />
                            <InputSwitch checked={categoryGrid} onChange={(event) => setCategoryGrid(event.value)} label="Category grid" />
                            <InputSwitch checked={valueAxis} onChange={(event) => setValueAxis(event.value)} label="Value axis" />
                            <InputSwitch checked={categoryAxis} onChange={(event) => setCategoryAxis(event.value)} label="Category axis" />
                            <InputSwitch checked={dim} onChange={(event) => setDim(event.value)} label="Dim on hover" />
                            <InputSwitch checked={followPointer} onChange={(event) => setFollowPointer(event.value)} label="Follow pointer" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <BarChart
                            key={animate ? 'animated' : 'static'}
                            data={data}
                            series={series}
                            orientation={orientation}
                            mode={mode}
                            legendPosition={legendPosition}
                            legendAlign={legendAlign}
                            barFill={barFill}
                            barRadius={barRadius}
                            barRadiusPosition={pill ? 'both' : 'end'}
                            barGap={barGap}
                            groupGap={groupGap}
                            stackGap={stackGap}
                            maxBarSize={maxBarSize || undefined}
                            showBarBackground={tracks}
                            reverseCategories={reverse}
                            showValues={showValues}
                            valueLabelPosition={labelPosition}
                            stackLabels={stackLabels}
                            gridStyle={gridStyle}
                            showCategoryGrid={categoryGrid}
                            showValueAxis={valueAxis}
                            showCategoryAxis={categoryAxis}
                            secondaryAxisLabel="Conversion"
                            formatSecondaryTick={formatPercentTick}
                            tooltipMode={tooltipMode}
                            tooltipSort={tooltipSort}
                            dimOnHover={dim}
                            axisFontSize={axisFont}
                            tooltipFollowPointer={followPointer}
                            animate={animate}
                            animationDuration={duration}
                            height={orientation === 'vertical' ? 320 : undefined}
                            barSize={56}
                            ariaLabel="Visitors per quarter by channel"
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
