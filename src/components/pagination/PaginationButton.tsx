import React, { memo } from 'react';

import cn from 'classnames';

import type { PaginationItemRenderArgs, PaginationItemType } from './pagination-types';

interface PaginationButtonProps {
    type: PaginationItemType;
    page: number;
    label: string;
    selected?: boolean;
    disabled: boolean;
    onSelect: (page: number) => void;
    renderItem?: (args: PaginationItemRenderArgs) => React.ReactNode;
    children: React.ReactNode;
}

const PaginationButtonBase = ({
    type,
    page,
    label,
    selected = false,
    disabled,
    onSelect,
    renderItem,
    children,
}: PaginationButtonProps): React.ReactElement => (
    <li className={cn('eui-pagination-cell', `eui-pagination-cell-${type}`)}>
        <button
            type="button"
            className={cn('eui-pagination-item', `eui-pagination-item-${type}`, {
                'eui-pagination-item-active': selected,
            })}
            aria-label={label}
            aria-current={selected ? 'page' : undefined}
            disabled={disabled}
            onClick={() => onSelect(page)}
        >
            {renderItem ? renderItem({ type, page, selected, disabled }) : children}
        </button>
    </li>
);

const PaginationButton = memo(PaginationButtonBase);

export { PaginationButton };
