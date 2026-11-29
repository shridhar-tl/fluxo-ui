import React, { memo } from 'react';

import cn from 'classnames';

import type { WaffleIcon, WaffleLegendPosition, WaffleShape } from './waffle-types';

export interface WaffleLegendItem {
    key: string;
    index: number;
    label: string;
    color?: string;
    icon?: WaffleIcon;
    valueText: string;
    note?: string;
    hidden: boolean;
    toggleable: boolean;
}

interface WaffleLegendProps {
    items: WaffleLegendItem[];
    shape: WaffleShape;
    position: Exclude<WaffleLegendPosition, 'none'>;
    activeIndex: number | null;
    label: string;
    onToggle: (key: string) => void;
    onHover: (index: number | null) => void;
}

const WaffleLegendBase: React.FC<WaffleLegendProps> = ({ items, shape, position, activeIndex, label, onToggle, onHover }) => (
    <ul className={cn('eui-waffle-legend', `eui-waffle-legend-${position}`)} aria-label={label}>
        {items.map((item) => {
            const Icon = shape === 'icon' ? item.icon : undefined;
            const content = (
                <>
                    <span
                        className={cn('eui-waffle-swatch', `eui-waffle-swatch-${Icon ? 'icon' : shape === 'icon' ? 'rounded' : shape}`, { 'eui-waffle-swatch-empty': item.index === -1 })}
                        style={item.color ? { color: item.color } : undefined}
                        aria-hidden="true"
                    >
                        {Icon && <Icon width={14} height={14} focusable="false" />}
                    </span>
                    <span className="eui-waffle-legend-label">{item.label}</span>
                    {item.valueText && <span className="eui-waffle-legend-value">{item.valueText}</span>}
                    {item.note && <span className="eui-waffle-legend-note">{item.note}</span>}
                </>
            );
            const itemClass = cn('eui-waffle-legend-item', {
                'eui-waffle-legend-item-hidden': item.hidden,
                'eui-waffle-legend-item-active': activeIndex !== null && activeIndex === item.index && !item.hidden,
            });
            return (
                <li key={item.key} className="eui-waffle-legend-entry">
                    {item.toggleable ? (
                        <button
                            type="button"
                            className={cn(itemClass, 'eui-waffle-legend-toggle')}
                            aria-pressed={!item.hidden}
                            onClick={() => onToggle(item.key)}
                            onPointerEnter={() => !item.hidden && onHover(item.index)}
                            onPointerLeave={() => onHover(null)}
                            onFocus={() => !item.hidden && onHover(item.index)}
                            onBlur={() => onHover(null)}
                        >
                            {content}
                        </button>
                    ) : (
                        <span
                            className={itemClass}
                            onPointerEnter={() => !item.hidden && onHover(item.index)}
                            onPointerLeave={() => onHover(null)}
                        >
                            {content}
                        </span>
                    )}
                </li>
            );
        })}
    </ul>
);

const WaffleLegend = memo(WaffleLegendBase);

export { WaffleLegend };
