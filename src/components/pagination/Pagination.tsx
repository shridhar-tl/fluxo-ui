import React, { useCallback, useMemo, useState } from 'react';

import cn from 'classnames';

import type { PaginationProps, ResolvedPaginationLabels } from './pagination-types';
import { clampPage, defaultPaginationLabels, getItemRange, getTotalPages } from './pagination-utils';
import { PaginationJump } from './PaginationJump';
import { PaginationList } from './PaginationList';
import { PaginationPageSize } from './PaginationPageSize';
import '../eui-base.scss';
import './pagination.scss';

const defaultPageSizeOptions = [10, 20, 25, 50, 75, 100];

const Pagination: React.FC<PaginationProps> = ({
    page,
    defaultPage = 1,
    totalItems,
    totalPages: totalPagesProp,
    pageSize: pageSizeProp,
    defaultPageSize,
    pageSizeOptions = defaultPageSizeOptions,
    onPageChange,
    onPageSizeChange,
    variant = 'pages',
    size = 'md',
    shape = 'rounded',
    appearance = 'outlined',
    align = 'between',
    siblingCount = 1,
    boundaryCount = 1,
    showFirstLast,
    showPrevNext = true,
    showPageSize = false,
    showPageJump = false,
    showTotal = false,
    hideOnSinglePage = false,
    keyboardNavigation = true,
    responsive = true,
    renderTotal,
    renderItem,
    labels,
    disabled = false,
    className,
    id,
    ariaLabel = 'Pagination',
}) => {
    const [internalPage, setInternalPage] = useState<number>(defaultPage);
    const [internalPageSize, setInternalPageSize] = useState<number>(defaultPageSize ?? pageSizeOptions[0] ?? 10);

    const pageSize = Math.max(1, pageSizeProp ?? internalPageSize);
    const totalPages = getTotalPages(totalPagesProp, totalItems, pageSize);
    const currentPage = clampPage(page ?? internalPage, totalPages);

    const resolvedLabels = useMemo<ResolvedPaginationLabels>(() => ({ ...defaultPaginationLabels, ...labels }), [labels]);

    const changePage = useCallback(
        (next: number) => {
            const target = clampPage(next, totalPages);
            if (disabled || target === currentPage) return;
            if (page === undefined) setInternalPage(target);
            onPageChange?.(target);
        },
        [totalPages, disabled, currentPage, page, onPageChange],
    );

    const changePageSize = useCallback(
        (nextSize: number) => {
            if (disabled) return;
            if (pageSizeProp === undefined) setInternalPageSize(nextSize);
            if (page === undefined) setInternalPage(1);
            onPageSizeChange?.(nextSize, 1);
        },
        [disabled, pageSizeProp, page, onPageSizeChange],
    );

    const totalContent = useMemo(() => {
        if (!showTotal) return null;
        const { start, end } = getItemRange(currentPage, pageSize, totalItems ?? 0);
        if (renderTotal) return renderTotal({ page: currentPage, pageSize, totalPages, totalItems, start, end });
        if (totalItems !== undefined) return resolvedLabels.range(start, end, totalItems);
        return resolvedLabels.status(currentPage, totalPages);
    }, [showTotal, currentPage, pageSize, totalItems, renderTotal, totalPages, resolvedLabels]);

    if (hideOnSinglePage && totalPages <= 1) return null;

    const hasMeta = showTotal || showPageSize;

    return (
        <nav
            id={id}
            aria-label={ariaLabel}
            className={cn(
                'eui-pagination',
                `eui-pagination-${variant}`,
                `eui-pagination-size-${size}`,
                `eui-pagination-shape-${shape}`,
                `eui-pagination-appearance-${appearance}`,
                `eui-pagination-align-${align}`,
                {
                    'eui-pagination-responsive': responsive,
                    'eui-pagination-disabled': disabled,
                },
                className,
            )}
        >
            <div className="eui-pagination-inner">
                {hasMeta && (
                    <div className="eui-pagination-meta">
                        {showTotal && <div className="eui-pagination-total">{totalContent}</div>}
                        {showPageSize && (
                            <PaginationPageSize
                                pageSize={pageSize}
                                options={pageSizeOptions}
                                label={resolvedLabels.rowsPerPage}
                                size={size}
                                disabled={disabled}
                                onChange={changePageSize}
                            />
                        )}
                    </div>
                )}
                <div className="eui-pagination-controls">
                    <PaginationList
                        variant={variant}
                        page={currentPage}
                        totalPages={totalPages}
                        siblingCount={siblingCount}
                        boundaryCount={boundaryCount}
                        showFirstLast={showFirstLast ?? variant !== 'dots'}
                        showPrevNext={showPrevNext}
                        keyboardNavigation={keyboardNavigation}
                        disabled={disabled}
                        size={size}
                        labels={resolvedLabels}
                        renderItem={renderItem}
                        onPageChange={changePage}
                    />
                    {showPageJump && variant !== 'compact' && (
                        <PaginationJump
                            inline={false}
                            page={currentPage}
                            totalPages={totalPages}
                            size={size}
                            disabled={disabled}
                            labels={resolvedLabels}
                            onJump={changePage}
                        />
                    )}
                </div>
            </div>
            <span className="eui-visually-hidden" aria-live="polite" aria-atomic="true">
                {resolvedLabels.status(currentPage, totalPages)}
            </span>
        </nav>
    );
};

export { Pagination };
