import React, { memo } from 'react';

import cn from 'classnames';

import '../eui-base.scss';
import './chart-axis-labels.scss';
import { Avatar } from '../avatar/Avatar';
import type { ChartAxisLabelHandler, ChartAxisLabelItem, ChartAxisLabelRenderer } from './chart-axis-labels-types';

interface ChartAxisLabelDefaultProps {
    item: ChartAxisLabelItem;
    imageSize: number;
    showText: boolean;
}

const ChartAxisLabelDefault: React.FC<ChartAxisLabelDefaultProps> = ({ item, imageSize, showText }) => (
    <span className="eui-chart-axis-label-default" title={item.text} aria-hidden="true">
        {item.image && (
            <Avatar
                className="eui-chart-axis-label-image"
                src={item.image.src}
                name={item.image.name}
                alt={item.image.alt ?? ''}
                shape={item.image.shape}
                size={imageSize}
                loading="eager"
            />
        )}
        {(showText || !item.image) && <span className="eui-chart-axis-label-text">{item.text}</span>}
    </span>
);

interface ChartAxisLabelsProps {
    items: ChartAxisLabelItem[];
    imageSize: number;
    showImageText: boolean;
    className?: string;
    style?: React.CSSProperties;
    render?: ChartAxisLabelRenderer;
    onItemHover?: ChartAxisLabelHandler;
    onItemLeave?: () => void;
    onItemClick?: ChartAxisLabelHandler;
}

const ChartAxisLabelsBase: React.FC<ChartAxisLabelsProps> = ({ items, imageSize, showImageText, className, style, render, onItemHover, onItemLeave, onItemClick }) => (
    <div className={cn('eui-chart-axis-labels', className)} style={style}>
        {items.map((item) => {
            const renderDefault = () => <ChartAxisLabelDefault item={item} imageSize={imageSize} showText={showImageText} />;
            const custom = render ? render(item, renderDefault) : undefined;
            return (
                <div
                    key={item.key}
                    className={cn('eui-chart-axis-label', `eui-chart-axis-label-${item.side}`, {
                        'eui-chart-axis-label-active': item.active,
                        'eui-chart-axis-label-clickable': Boolean(onItemClick),
                    })}
                    style={{ left: `${item.left}px`, top: `${item.top}px`, width: `${Math.max(0, item.width)}px`, height: `${Math.max(0, item.height)}px` }}
                    onPointerEnter={onItemHover ? () => onItemHover(item) : undefined}
                    onPointerLeave={onItemLeave ? (event) => event.pointerType === 'mouse' && onItemLeave() : undefined}
                    onClick={onItemClick ? () => onItemClick(item) : undefined}
                >
                    {custom === undefined ? renderDefault() : custom}
                </div>
            );
        })}
    </div>
);

const ChartAxisLabels = memo(ChartAxisLabelsBase);

export { ChartAxisLabels };
