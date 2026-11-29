import React from 'react';

import { Sparkline, Treemap } from '../../../components';
import type { TreemapCellRenderContext, TreemapNodeInfo } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { formatSignedPercent, productPortfolio } from './treemap-story-data';
import type { ProductMeta } from './treemap-story-data';

const cellStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '0.25rem',
    height: '100%',
    padding: '0.625rem 0.75rem',
    boxSizing: 'border-box',
    pointerEvents: 'none',
};

const titleStyle: React.CSSProperties = { fontWeight: 700, fontSize: '0.9375rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const metaStyle: React.CSSProperties = { fontSize: '0.75rem', opacity: 0.9, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

const growthColor = (info: TreemapNodeInfo<ProductMeta>): string | undefined => {
    if (info.colorValue === null) return undefined;
    if (info.colorValue >= 10) return '#15803d';
    if (info.colorValue >= 0) return '#0e7490';
    return '#b91c1c';
};

const renderCell = ({ info, rect, textColor, formattedValue }: TreemapCellRenderContext<ProductMeta>) => {
    if (rect.width < 70 || rect.height < 48) return null;
    const meta = info.node?.data;
    return (
        <div style={{ ...cellStyle, color: textColor }} aria-hidden="true">
            <div style={{ minWidth: 0 }}>
                <div style={titleStyle}>{info.label}</div>
                <div style={metaStyle}>
                    {formattedValue} · {info.colorValue !== null ? formatSignedPercent(info.colorValue) : ''}
                </div>
            </div>
            {meta && rect.height >= 90 && (
                <Sparkline
                    data={meta.trend}
                    width="100%"
                    height={Math.min(40, rect.height - 60)}
                    color={textColor}
                    dots="last"
                    interactive={false}
                    animate={false}
                />
            )}
            {meta && rect.height >= 72 && <div style={metaStyle}>{meta.owner}</div>}
        </div>
    );
};

const code = `import { Sparkline, Treemap } from 'fluxo-ui/charts';
import type { TreemapCellRenderContext, TreemapNodeInfo } from 'fluxo-ui/charts';

const growthColor = (info: TreemapNodeInfo<Product>) =>
    info.colorValue === null ? undefined : info.colorValue >= 10 ? '#15803d' : info.colorValue >= 0 ? '#0e7490' : '#b91c1c';

const renderCell = ({ info, rect, textColor, formattedValue }: TreemapCellRenderContext<Product>) =>
    rect.width < 70 || rect.height < 48 ? null : (
        <div style={{ color: textColor, padding: 10 }}>
            <strong>{info.label}</strong>
            <div>{formattedValue}</div>
            <Sparkline data={info.node?.data?.trend} width="100%" height={32} color={textColor} interactive={false} />
        </div>
    );

<Treemap<Product>
    data={products}
    getColor={growthColor}
    renderCell={renderCell}
    formatValue={(v) => \`$\${v}K\`}
    appearance="rounded"
/>`;

const formatRevenue = (value: number) => `$${value}K`;

const CustomRendering: React.FC = () => (
    <>
        <ComponentDemo
            title="Custom cells and colors"
            description="renderCell replaces a tile's content while the tile keeps its position, focus, tooltip and keyboard support. getColor picks any color per node; text color stays readable on it."
        >
            <div style={{ width: '100%' }}>
                <Treemap<ProductMeta>
                    data={productPortfolio}
                    colorMode="value"
                    getColor={growthColor}
                    renderCell={renderCell}
                    formatValue={formatRevenue}
                    formatColorValue={formatSignedPercent}
                    colorValueLabel="Growth"
                    valueLabel="Revenue"
                    rootLabel="Products"
                    appearance="rounded"
                    height={380}
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default CustomRendering;
