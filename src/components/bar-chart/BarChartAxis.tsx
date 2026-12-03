import React, { memo } from 'react';

import cn from 'classnames';

import type { AxisTitleShape, BarChartLayout } from './bar-chart-layout';
import { translateStyle } from './bar-chart-paths';
import type { BarChartGridStyle } from './bar-chart-types';

interface BarChartAxisProps {
    layout: BarChartLayout;
    vertical: boolean;
    showGrid: boolean;
    showCategoryGrid: boolean;
    gridStyle: BarChartGridStyle;
    showAxisLine: boolean;
}

const AxisTitle: React.FC<{ title: AxisTitleShape }> = ({ title }) => (
    <text
        className="eui-bar-chart-axis-title"
        textAnchor="middle"
        dominantBaseline={title.rotate ? 'central' : undefined}
        style={translateStyle(title.x, title.y, title.rotate ? 90 : 0)}
    >
        {title.text}
    </text>
);

const BarChartAxisBase: React.FC<BarChartAxisProps> = ({ layout, vertical, showGrid, showCategoryGrid, gridStyle, showAxisLine }) => {
    const { plot, ticks, categories, categoryRotation, valueTitle, categoryTitle, secondaryTicks, secondaryTickOffset, secondaryTitle, categoryLabelOffset, tickLabelOffset } = layout;
    const labelY = categoryLabelOffset;
    const gridClass = cn('eui-bar-chart-grid', { [`eui-bar-chart-grid-${gridStyle}`]: gridStyle !== 'solid' });
    const plotWidth = plot.right - plot.left;
    const plotHeight = plot.bottom - plot.top;
    const valueLine = (key: string, position: number, className: string) =>
        vertical ? (
            <line key={key} className={className} x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, position)} />
        ) : (
            <line key={key} className={className} x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(position, plot.top)} />
        );
    const categoryLine = (key: string, position: number) =>
        vertical ? (
            <line key={key} className={gridClass} x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(position, plot.top)} />
        ) : (
            <line key={key} className={gridClass} x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, position)} />
        );
    return (
        <g className="eui-bar-chart-axis">
            {showGrid && ticks.map((tick) => valueLine(`g${tick.value}`, tick.position, gridClass))}
            {showCategoryGrid && (
                <>
                    {categories.map((category) => categoryLine(`cg-${category.id}`, vertical ? category.band.x : category.band.y))}
                    {categoryLine('cg-end', vertical ? plot.right : plot.bottom)}
                </>
            )}
            {showAxisLine &&
                (vertical ? (
                    <line className="eui-bar-chart-domain" x1={0} x2={plotWidth} y1={0} y2={0} style={translateStyle(plot.left, plot.bottom)} />
                ) : (
                    <line className="eui-bar-chart-domain" x1={0} x2={0} y1={0} y2={plotHeight} style={translateStyle(plot.left, plot.top)} />
                ))}
            {ticks.map((tick) =>
                tick.showLabel ? (
                    <text
                        key={`t${tick.value}`}
                        className="eui-bar-chart-tick"
                        textAnchor={vertical ? 'end' : 'middle'}
                        dominantBaseline={vertical ? 'central' : undefined}
                        style={vertical ? translateStyle(plot.left - 8, tick.position) : translateStyle(tick.position, tickLabelOffset)}
                    >
                        {tick.label}
                    </text>
                ) : null,
            )}
            {secondaryTicks?.map((tick) =>
                tick.showLabel ? (
                    <text
                        key={`s${tick.value}`}
                        className="eui-bar-chart-tick eui-bar-chart-tick-secondary"
                        textAnchor={vertical ? 'start' : 'middle'}
                        dominantBaseline={vertical ? 'central' : undefined}
                        style={vertical ? translateStyle(secondaryTickOffset, tick.position) : translateStyle(tick.position, secondaryTickOffset)}
                    >
                        {tick.label}
                    </text>
                ) : null,
            )}
            {categories.map((category) => {
                if (!category.visible || layout.customCategoryLabels) return null;
                const title = category.text !== category.full ? <title>{category.full}</title> : null;
                const flat = !vertical || categoryRotation === 0;
                return (
                    <text
                        key={category.id}
                        className="eui-bar-chart-category"
                        textAnchor={!vertical || categoryRotation !== 0 ? 'end' : 'middle'}
                        dominantBaseline={!vertical || categoryRotation !== 0 ? 'central' : undefined}
                        style={
                            !vertical
                                ? translateStyle(plot.left - 8, category.position)
                                : translateStyle(category.position, labelY, flat ? 0 : categoryRotation)
                        }
                    >
                        {title}
                        {category.text}
                    </text>
                );
            })}
            {valueTitle && <AxisTitle title={valueTitle} />}
            {categoryTitle && <AxisTitle title={categoryTitle} />}
            {secondaryTitle && <AxisTitle title={secondaryTitle} />}
        </g>
    );
};

const BarChartAxis = memo(BarChartAxisBase);

export { BarChartAxis };
