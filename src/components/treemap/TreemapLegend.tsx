import React from 'react';

import cn from 'classnames';

import type { TreemapLegendPosition } from './treemap-types';

export interface TreemapLegendSwatch {
    key: string;
    label: string;
    color: string;
}

export interface TreemapLegendScale {
    gradient: string;
    min: string;
    mid: string | null;
    max: string;
    title?: string;
}

interface TreemapLegendProps {
    position: TreemapLegendPosition;
    swatches: TreemapLegendSwatch[];
    scale: TreemapLegendScale | null;
    activeKey: string | null;
    onSwatchEnter: (key: string | null) => void;
}

const TreemapLegend: React.FC<TreemapLegendProps> = ({ position, swatches, scale, activeKey, onSwatchEnter }) => {
    if (!scale && swatches.length === 0) return null;
    const vertical = position === 'right';
    return (
        <div className={cn('eui-treemap-legend', `eui-treemap-legend-${position}`)} role="group" aria-label="Legend">
            {scale ? (
                <div className="eui-treemap-legend-scale">
                    {scale.title && <span className="eui-treemap-legend-title">{scale.title}</span>}
                    <span
                        className="eui-treemap-legend-gradient"
                        style={{ backgroundImage: `linear-gradient(${vertical ? 'to top' : 'to right'}, ${scale.gradient})` }}
                        aria-hidden="true"
                    />
                    <span className="eui-treemap-legend-ticks">
                        <span>{vertical ? scale.max : scale.min}</span>
                        {scale.mid !== null && <span>{scale.mid}</span>}
                        <span>{vertical ? scale.min : scale.max}</span>
                    </span>
                    <span className="eui-visually-hidden">{`Color scale from ${scale.min}${scale.mid !== null ? ` through ${scale.mid}` : ''} to ${scale.max}`}</span>
                </div>
            ) : (
                <ul className="eui-treemap-legend-list">
                    {swatches.map((swatch) => (
                        <li
                            key={swatch.key}
                            className={cn('eui-treemap-legend-item', { 'eui-treemap-legend-item-dim': activeKey !== null && activeKey !== swatch.key })}
                            onPointerEnter={() => onSwatchEnter(swatch.key)}
                            onPointerLeave={() => onSwatchEnter(null)}
                        >
                            <span className="eui-treemap-legend-swatch" style={{ backgroundColor: swatch.color }} aria-hidden="true" />
                            <span className="eui-treemap-legend-label">{swatch.label}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export { TreemapLegend };
