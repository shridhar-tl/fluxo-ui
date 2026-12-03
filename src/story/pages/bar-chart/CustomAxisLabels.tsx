import React, { useCallback, useState } from 'react';

import { BarChart } from '../../../charts';
import type { BarChartCategoryInfo, BarChartCategoryLabelContext, BarChartImageShape } from '../../../charts';
import { InputSwitch, SelectButton, Slider } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowLabelStyle } from '../../demo-styles';
import { formatDecimal, roundValue } from '../../story-format';
import { authorData, authorSeries, chartFrameStyle, reviewerData, reviewerRows, reviewerSeries } from './bar-chart-story-data';

const shapeItems = [
    { value: 'circle', label: 'Circle' },
    { value: 'rounded', label: 'Rounded' },
    { value: 'square', label: 'Square' },
];

const wrapperStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: 720 };
const controlsStyle: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '1rem' };
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.375rem', minWidth: 160 };
const reviewerLabelStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'flex-end', minWidth: 0 };
const reviewerTextStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: 0, lineHeight: 1.25 };
const reviewerNameStyle: React.CSSProperties = { color: 'var(--eui-text)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' };
const reviewerTeamStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.6875rem' };

const trendStyle = (trend: number): React.CSSProperties => ({
    fontSize: '0.6875rem',
    fontWeight: 700,
    color: trend > 0 ? 'var(--eui-btn-success-tone)' : trend < 0 ? 'var(--eui-btn-danger-tone)' : 'var(--eui-text-muted)',
});

const trendText = (trend: number) => (trend > 0 ? `▲ ${trend}%` : trend < 0 ? `▼ ${Math.abs(trend)}%` : '• 0%');

const renderReviewerLabel = (context: BarChartCategoryLabelContext) => {
    const row = reviewerRows[context.index];
    return (
        <span style={reviewerLabelStyle}>
            <span style={reviewerTextStyle}>
                <span style={reviewerNameStyle}>{row.name}</span>
                <span style={reviewerTeamStyle}>{row.team}</span>
                <span style={trendStyle(row.trend)}>{trendText(row.trend)}</span>
            </span>
            {context.renderDefault()}
        </span>
    );
};

const imagesCode = `const authors: BarChartDatum[] = [
    { label: 'Jane Cooper', image: 'https://example.com/jane.png', values: { merged: 24, open: 4, declined: 2, age: 3.2 } },
    { label: 'Leslie Alexander', image: { name: 'Leslie Alexander' }, values: { merged: 9, open: 1, declined: 1, age: 1.7 } },
];

<BarChart
    data={authors}
    series={[
        { key: 'merged', label: 'Merged', color: 'success', stack: 'prs' },
        { key: 'open', label: 'Open', color: 'warning', stack: 'prs' },
        { key: 'declined', label: 'Declined', color: 'danger', stack: 'prs' },
        { key: 'age', label: 'Avg. age (days)', type: 'line', axis: 'secondary', color: 'info', curve: 'smooth' },
    ]}
    mode="stacked"
    categoryImageSize={36}
    categoryImageShape="circle"
    showCategoryImageLabel
    maxBarSize={56}
    integerTicks
    onCategoryClick={(info) => openAuthor(info.datum)}
/>`;

const renderCode = `const renderReviewer = (context: BarChartCategoryLabelContext) => (
    <span className="reviewer-label">
        <span className="reviewer-text">
            <strong>{context.label}</strong>
            <small>{teams[context.index]}</small>
        </span>
        {context.renderDefault()}
    </span>
);

<BarChart
    data={reviewers}
    series={reviewerSeries}
    orientation="horizontal"
    mode="stacked"
    categoryLabelSize={190}
    categoryImageSize={32}
    renderCategoryLabel={renderReviewer}
/>`;

const CustomAxisLabels: React.FC = () => {
    const [shape, setShape] = useState<BarChartImageShape>('circle');
    const [showNames, setShowNames] = useState(true);
    const [imageSize, setImageSize] = useState(36);
    const [selected, setSelected] = useState<string | null>(null);
    const onCategoryClick = useCallback((info: BarChartCategoryInfo) => setSelected(info.datum.label), []);

    return (
        <>
            <ComponentDemo
                title="Images on the category axis"
                description="Give each category an image to show it on the axis in place of the text label. Images load lazily and fall back to initials when the URL fails or no src is given. They shrink to fit narrow categories, and only every n-th image is shown when even the smallest size does not fit."
            >
                <div style={wrapperStyle}>
                    <div style={controlsStyle}>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Shape</span>
                            <SelectButton items={shapeItems} value={shape} onChange={(event) => setShape(event.value as BarChartImageShape)} ariaLabel="Image shape" />
                        </div>
                        <div style={fieldStyle}>
                            <span style={rowLabelStyle}>Image size · {imageSize}px</span>
                            <Slider
                                value={imageSize}
                                min={16}
                                max={56}
                                step={1}
                                snap
                                valueFormat={formatDecimal}
                                onChange={(value) => setImageSize(roundValue(value as number, 0))}
                                ariaLabel="Image size"
                            />
                        </div>
                        <InputSwitch checked={showNames} onChange={(event) => setShowNames(event.value)} label="Show names" />
                    </div>
                    <div style={chartFrameStyle}>
                        <BarChart
                            data={authorData}
                            series={authorSeries}
                            mode="stacked"
                            height={360}
                            categoryImageSize={imageSize}
                            categoryImageShape={shape}
                            showCategoryImageLabel={showNames}
                            maxBarSize={56}
                            integerTicks
                            valueAxisLabel="Pull requests"
                            secondaryAxisLabel="Days"
                            onCategoryClick={onCategoryClick}
                            ariaLabel="Pull requests by author with average age"
                        />
                    </div>
                    <div style={readoutStyle} aria-live="polite">
                        {selected ? `Selected author: ${selected}` : 'Click a column to select an author.'}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={imagesCode} language="tsx" />
            </div>
            <ComponentDemo
                title="Render anything with renderCategoryLabel"
                description="renderCategoryLabel returns any React content for each category, placed in a box next to the plot. Reserve its size with categoryLabelSize. context.renderDefault() returns the built-in image or text so it can be combined with your own content; return undefined to keep the default label or null to hide it."
            >
                <div style={chartFrameStyle}>
                    <BarChart
                        data={reviewerData}
                        series={reviewerSeries}
                        orientation="horizontal"
                        mode="stacked"
                        barSize={56}
                        categoryLabelSize={190}
                        categoryImageSize={32}
                        renderCategoryLabel={renderReviewerLabel}
                        integerTicks
                        ariaLabel="Reviews by reviewer"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={renderCode} language="tsx" />
            </div>
        </>
    );
};

export default CustomAxisLabels;
