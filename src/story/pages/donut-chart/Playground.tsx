import React, { useMemo, useState } from 'react';

import { DonutChart } from '../../../charts';
import type { DonutChartCenterContent, DonutChartFill, DonutChartLabelContent, DonutChartLabelPosition, DonutChartLegendPosition, DonutChartLegendValue, DonutChartSelectionMode, DonutChartSort } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { panelStyle, rowLabelStyle, stackStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { salesData, trafficData } from './donut-chart-story-data';

const labelPositionItems = [
    { value: 'auto', label: 'Auto' },
    { value: 'inside', label: 'Inside' },
    { value: 'outside', label: 'Outside' },
    { value: 'none', label: 'None' },
];
const labelContentItems = [
    { value: 'percent', label: '%' },
    { value: 'value', label: 'Value' },
    { value: 'value-percent', label: 'Both' },
    { value: 'label', label: 'Label' },
    { value: 'label-percent', label: 'Label %' },
];
const legendItems = [
    { value: 'right', label: 'Right' },
    { value: 'left', label: 'Left' },
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
];
const legendValueItems = [
    { value: 'percent', label: '%' },
    { value: 'value', label: 'Value' },
    { value: 'none', label: 'None' },
];
const centerItems = [
    { value: 'active', label: 'Active' },
    { value: 'total', label: 'Total' },
    { value: 'none', label: 'None' },
];
const sortItems = [
    { value: 'none', label: 'None' },
    { value: 'descending', label: 'Desc' },
    { value: 'ascending', label: 'Asc' },
];
const selectionItems = [
    { value: 'none', label: 'None' },
    { value: 'single', label: 'Single' },
    { value: 'multiple', label: 'Multiple' },
];
const fillItems = [
    { value: 'solid', label: 'Solid' },
    { value: 'gradient', label: 'Gradient' },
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

const Playground: React.FC = () => {
    const [labelPosition, setLabelPosition] = useState<DonutChartLabelPosition>('auto');
    const [labelContent, setLabelContent] = useState<DonutChartLabelContent>('percent');
    const [legendPosition, setLegendPosition] = useState<DonutChartLegendPosition>('right');
    const [legendValue, setLegendValue] = useState<DonutChartLegendValue>('percent');
    const [centerContent, setCenterContent] = useState<DonutChartCenterContent>('active');
    const [sort, setSort] = useState<DonutChartSort>('none');
    const [selectionMode, setSelectionMode] = useState<DonutChartSelectionMode>('single');
    const [fill, setFill] = useState<DonutChartFill>('solid');
    const [innerRadius, setInnerRadius] = useState(0.6);
    const [padAngle, setPadAngle] = useState(1);
    const [cornerRadius, setCornerRadius] = useState(0);
    const [startAngle, setStartAngle] = useState(0);
    const [sweep, setSweep] = useState(360);
    const [height, setHeight] = useState(300);
    const [duration, setDuration] = useState(700);
    const [nested, setNested] = useState(false);
    const [dim, setDim] = useState(true);
    const [tooltip, setTooltip] = useState(true);
    const [followPointer, setFollowPointer] = useState(false);
    const [legend, setLegend] = useState(true);
    const [animate, setAnimate] = useState(true);

    const code = useMemo(() => {
        const attrs = [
            innerRadius !== 0.6 && `innerRadius={${formatDecimal(innerRadius)}}`,
            startAngle !== 0 && `startAngle={${startAngle}}`,
            startAngle + sweep !== 360 && `endAngle={${startAngle + sweep}}`,
            padAngle !== 1 && `padAngle={${formatDecimal(padAngle)}}`,
            cornerRadius !== 0 && `cornerRadius={${cornerRadius}}`,
            sort !== 'none' && `sort="${sort}"`,
            fill !== 'solid' && `fill="${fill}"`,
            labelPosition !== 'auto' && `labelPosition="${labelPosition}"`,
            labelContent !== 'percent' && `labelContent="${labelContent}"`,
            centerContent !== 'active' && `centerContent="${centerContent}"`,
            !legend && 'showLegend={false}',
            legend && legendPosition !== 'right' && `legendPosition="${legendPosition}"`,
            legend && legendValue !== 'percent' && `legendValue="${legendValue}"`,
            selectionMode !== 'none' && `selectionMode="${selectionMode}"`,
            !dim && 'dimOnHover={false}',
            !tooltip && 'showTooltip={false}',
            tooltip && followPointer && 'tooltipFollowPointer',
            height !== 280 && `height={${height}}`,
            !animate && 'animate={false}',
            animate && duration !== 700 && `animationDuration={${duration}}`,
        ].filter(Boolean);
        return `<DonutChart\n    data={${nested ? 'salesWithBreakdown' : 'visitsBySource'}}\n    ${attrs.join('\n    ')}\n/>`;
    }, [
        innerRadius,
        startAngle,
        sweep,
        padAngle,
        cornerRadius,
        sort,
        fill,
        labelPosition,
        labelContent,
        centerContent,
        legend,
        legendPosition,
        legendValue,
        selectionMode,
        dim,
        tooltip,
        followPointer,
        height,
        animate,
        duration,
        nested,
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
            <ComponentDemo title="Playground" description="Combine hole size, angles, gaps, corners, labels, legend, center content, selection, sorting, fills and nested rings.">
                <div style={stackStyle}>
                    <div style={controlGridStyle}>
                        {select('Labels', labelPositionItems, labelPosition, (next) => setLabelPosition(next as DonutChartLabelPosition))}
                        {select('Label content', labelContentItems, labelContent, (next) => setLabelContent(next as DonutChartLabelContent))}
                        {select('Legend', legendItems, legendPosition, (next) => setLegendPosition(next as DonutChartLegendPosition))}
                        {select('Legend value', legendValueItems, legendValue, (next) => setLegendValue(next as DonutChartLegendValue))}
                        {select('Center', centerItems, centerContent, (next) => setCenterContent(next as DonutChartCenterContent))}
                        {select('Sort', sortItems, sort, (next) => setSort(next as DonutChartSort))}
                        {select('Selection', selectionItems, selectionMode, (next) => setSelectionMode(next as DonutChartSelectionMode))}
                        {select('Fill', fillItems, fill, (next) => setFill(next as DonutChartFill))}
                        {slider('Inner radius', formatDecimal(innerRadius), innerRadius, 0, 0.9, 0.05, setInnerRadius, false)}
                        {slider('Pad angle', `${formatDecimal(padAngle)}°`, padAngle, 0, 8, 0.5, setPadAngle, false)}
                        {slider('Corner radius', `${cornerRadius}px`, cornerRadius, 0, 16, 1, setCornerRadius, true)}
                        {slider('Start angle', `${startAngle}°`, startAngle, -180, 180, 15, setStartAngle, true)}
                        {slider('Sweep', `${sweep}°`, sweep, 90, 360, 15, setSweep, true)}
                        {slider('Height', `${height}px`, height, 180, 480, 20, setHeight, true)}
                        {slider('Animation', `${duration}ms`, duration, 100, 2400, 100, setDuration, true)}
                        <div style={switchGridStyle}>
                            <InputSwitch checked={nested} onChange={(event) => setNested(event.value)} label="Nested ring" />
                            <InputSwitch checked={legend} onChange={(event) => setLegend(event.value)} label="Legend" />
                            <InputSwitch checked={tooltip} onChange={(event) => setTooltip(event.value)} label="Tooltip" />
                            <InputSwitch checked={followPointer} onChange={(event) => setFollowPointer(event.value)} label="Follow pointer" />
                            <InputSwitch checked={dim} onChange={(event) => setDim(event.value)} label="Dim on hover" />
                            <InputSwitch checked={animate} onChange={(event) => setAnimate(event.value)} label="Animate" />
                        </div>
                    </div>
                    <div style={chartBoxStyle}>
                        <DonutChart
                            key={`${animate ? 'animated' : 'static'}-${nested ? 'nested' : 'flat'}`}
                            data={nested ? salesData : trafficData}
                            innerRadius={innerRadius}
                            startAngle={startAngle}
                            endAngle={startAngle + sweep}
                            padAngle={padAngle}
                            cornerRadius={cornerRadius}
                            sort={sort}
                            fill={fill}
                            labelPosition={labelPosition}
                            labelContent={labelContent}
                            centerContent={centerContent}
                            showLegend={legend}
                            legendPosition={legendPosition}
                            legendValue={legendValue}
                            selectionMode={selectionMode}
                            dimOnHover={dim}
                            showTooltip={tooltip}
                            tooltipFollowPointer={followPointer}
                            height={height}
                            animate={animate}
                            animationDuration={duration}
                            ariaLabel={nested ? 'Sales by category and product' : 'Visits by traffic source'}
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
