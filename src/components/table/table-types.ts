import type { PaginationProps } from '../pagination/pagination-types';

export type Column = {
    title: string;
    field: string;
    helpText?: React.ReactNode;
    headerClassName?: string;
    cellClassName?: string;
    sortable?: boolean;
    hideBelow?: 'xs' | 'sm' | 'md' | 'mlg' | 'lg' | 'xl' | '2xl' | '3xl';
    template?: (row: any) => React.ReactNode;
};

export type OnChangeParams = {
    sortColumn?: Column;
    sortAsc?: boolean;
    count: number;
    pageNumber: number;
};

export type TablePaginationOptions = Omit<
    PaginationProps,
    | 'page'
    | 'defaultPage'
    | 'totalItems'
    | 'totalPages'
    | 'pageSize'
    | 'defaultPageSize'
    | 'pageSizeOptions'
    | 'onPageChange'
    | 'onPageSizeChange'
>;
