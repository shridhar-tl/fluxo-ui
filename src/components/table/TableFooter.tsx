import React from 'react';

import { Pagination } from '../pagination';
import type { TablePaginationOptions } from './table-types';

type TableFooterProps = {
    colSpan: number;
    page: number;
    pageSize: number;
    pageSizeOptions: number[];
    totalItems: number;
    compact?: boolean;
    options?: TablePaginationOptions;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
};

const TableFooter: React.FC<TableFooterProps> = ({
    colSpan,
    page,
    pageSize,
    pageSizeOptions,
    totalItems,
    compact,
    options,
    onPageChange,
    onPageSizeChange,
}) => (
    <tfoot className="eui-table-footer">
        <tr>
            <td colSpan={colSpan}>
                <Pagination
                    variant="simple"
                    appearance="ghost"
                    align="between"
                    size={compact ? 'sm' : 'md'}
                    showPageSize
                    {...options}
                    page={page}
                    pageSize={pageSize}
                    pageSizeOptions={pageSizeOptions}
                    totalItems={totalItems}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                />
            </td>
        </tr>
    </tfoot>
);

export default TableFooter;
