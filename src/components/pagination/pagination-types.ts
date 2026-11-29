import type { ReactNode } from 'react';

export type PaginationVariant = 'pages' | 'simple' | 'compact' | 'dots';
export type PaginationSize = 'sm' | 'md' | 'lg';
export type PaginationShape = 'rounded' | 'circle' | 'square';
export type PaginationAppearance = 'outlined' | 'filled' | 'soft' | 'ghost' | 'underline' | 'segmented';
export type PaginationAlign = 'start' | 'center' | 'end' | 'between';
export type PaginationItemType = 'page' | 'first' | 'previous' | 'next' | 'last';
export type PaginationRangeItem = number | 'start-ellipsis' | 'end-ellipsis';

export interface PaginationItemRenderArgs {
    type: PaginationItemType;
    page: number;
    selected: boolean;
    disabled: boolean;
}

export interface PaginationTotalRenderArgs {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems?: number;
    start: number;
    end: number;
}

export interface PaginationLabels {
    rowsPerPage?: string;
    goTo?: string;
    go?: string;
    of?: string;
    first?: string;
    previous?: string;
    next?: string;
    last?: string;
    pageInput?: string;
    page?: (page: number) => string;
    status?: (page: number, totalPages: number) => string;
    range?: (start: number, end: number, totalItems: number) => string;
}

export type ResolvedPaginationLabels = Required<PaginationLabels>;

export interface PaginationProps {
    page?: number;
    defaultPage?: number;
    totalItems?: number;
    totalPages?: number;
    pageSize?: number;
    defaultPageSize?: number;
    pageSizeOptions?: number[];
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number, page: number) => void;
    variant?: PaginationVariant;
    size?: PaginationSize;
    shape?: PaginationShape;
    appearance?: PaginationAppearance;
    align?: PaginationAlign;
    siblingCount?: number;
    boundaryCount?: number;
    showFirstLast?: boolean;
    showPrevNext?: boolean;
    showPageSize?: boolean;
    showPageJump?: boolean;
    showTotal?: boolean;
    hideOnSinglePage?: boolean;
    keyboardNavigation?: boolean;
    responsive?: boolean;
    renderTotal?: (args: PaginationTotalRenderArgs) => ReactNode;
    renderItem?: (args: PaginationItemRenderArgs) => ReactNode;
    labels?: PaginationLabels;
    disabled?: boolean;
    className?: string;
    id?: string;
    ariaLabel?: string;
}
