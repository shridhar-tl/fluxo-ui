import React, { memo } from 'react';

import cn from 'classnames';

import { CheckIcon, ChevronRightIcon } from '../../assets/icons';
import type { TreemapCellRenderContext, TreemapLabelPosition, TreemapNodeInfo, TreemapRect } from './treemap-types';
import type { TreemapItem } from './treemap-utils';

export interface TreemapCellModel<T = unknown> {
    key: string;
    domId: string;
    item: TreemapItem<T>;
    info: TreemapNodeInfo<T>;
    rect: TreemapRect;
    level: number;
    posInSet: number;
    setSize: number;
    isGroup: boolean;
    header: number;
    color: string;
    textColor: string;
    formattedValue: string;
    formattedPercent: string;
    showLabel: boolean;
    showValue: boolean;
    drillable: boolean;
    fontSize: number | null;
    ariaLabel: string;
}

interface TreemapCellProps<T> {
    model: TreemapCellModel<T>;
    tabbable: boolean;
    selectable: boolean;
    actionable: boolean;
    selected: boolean;
    hovered: boolean;
    dimmed: boolean;
    showPercent: boolean;
    labelPosition: TreemapLabelPosition;
    renderLabel?: (context: TreemapCellRenderContext<T>) => React.ReactNode;
    renderCell?: (context: TreemapCellRenderContext<T>) => React.ReactNode;
}

type CellStyle = React.CSSProperties & Record<`--${string}`, string>;

const buildContext = <T,>(model: TreemapCellModel<T>, selected: boolean, hovered: boolean): TreemapCellRenderContext<T> => ({
    info: model.info,
    rect: model.rect,
    isGroup: model.isGroup,
    textColor: model.textColor,
    formattedValue: model.formattedValue,
    formattedPercent: model.formattedPercent,
    showLabel: model.showLabel,
    showValue: model.showValue,
    selected,
    hovered,
    drillable: model.drillable,
});

const TreemapCellInner = <T,>({
    model,
    tabbable,
    selectable,
    actionable,
    selected,
    hovered,
    dimmed,
    showPercent,
    labelPosition,
    renderLabel,
    renderCell,
}: TreemapCellProps<T>) => {
    const { item, rect, isGroup, header } = model;
    const interactive = !item.disabled && item.kind !== 'remainder';
    const context = renderLabel || renderCell ? buildContext(model, selected, hovered) : null;
    const valueText = showPercent ? `${model.formattedValue} · ${model.formattedPercent}` : model.formattedValue;

    const style: CellStyle = {
        transform: `translate(${rect.x}px, ${rect.y}px)`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        '--eui-treemap-cell': model.color,
        '--eui-treemap-cell-text': model.textColor,
    };
    if (header > 0) style['--eui-treemap-header'] = `${header}px`;

    const renderLeaf = () => {
        if (renderCell && context) return renderCell(context);
        if (!model.showLabel) return null;
        return (
            <div
                className={cn('eui-treemap-content', `eui-treemap-content-${labelPosition}`)}
                style={model.fontSize ? { fontSize: `${model.fontSize}px` } : undefined}
                aria-hidden="true"
            >
                {renderLabel && context ? (
                    renderLabel(context)
                ) : (
                    <>
                        <span className="eui-treemap-label">{item.label}</span>
                        {model.showValue && <span className="eui-treemap-value">{valueText}</span>}
                    </>
                )}
            </div>
        );
    };

    const renderHeader = () => {
        if (header <= 0) return null;
        return (
            <div className="eui-treemap-header" aria-hidden="true">
                {renderLabel && context ? (
                    renderLabel(context)
                ) : (
                    <>
                        <span className="eui-treemap-label">{item.label}</span>
                        {model.showValue && <span className="eui-treemap-value">{valueText}</span>}
                    </>
                )}
                {model.drillable && <ChevronRightIcon className="eui-treemap-header-icon" aria-hidden="true" focusable="false" />}
            </div>
        );
    };

    return (
        <div
            id={model.domId}
            role="treeitem"
            data-treemap-key={model.key}
            tabIndex={tabbable ? 0 : -1}
            aria-level={model.level}
            aria-setsize={model.setSize}
            aria-posinset={model.posInSet}
            aria-label={model.ariaLabel}
            aria-selected={selectable && interactive ? selected : undefined}
            aria-expanded={item.children.length > 0 && item.kind !== 'remainder' ? isGroup : undefined}
            aria-disabled={interactive ? undefined : true}
            className={cn('eui-treemap-cell', `eui-treemap-level-${Math.min(model.level, 6)}`, {
                'eui-treemap-group': isGroup,
                'eui-treemap-leaf': !isGroup,
                'eui-treemap-other': item.kind === 'other',
                'eui-treemap-remainder': item.kind === 'remainder',
                'eui-treemap-disabled': item.disabled,
                'eui-treemap-drillable': model.drillable && interactive,
                'eui-treemap-clickable': interactive && (actionable || model.drillable),
                'eui-treemap-selected': selected,
                'eui-treemap-hovered': hovered,
                'eui-treemap-dimmed': dimmed,
                'eui-treemap-tiny': rect.width < 6 || rect.height < 6,
            })}
            style={style}
        >
            {isGroup ? renderHeader() : renderLeaf()}
            {selected && rect.width >= 30 && rect.height >= 30 && (
                <span className="eui-treemap-check" aria-hidden="true">
                    <CheckIcon focusable="false" />
                </span>
            )}
        </div>
    );
};

const TreemapCell = memo(TreemapCellInner) as typeof TreemapCellInner;

export { TreemapCell };
