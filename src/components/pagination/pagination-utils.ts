import type { PaginationRangeItem, ResolvedPaginationLabels } from './pagination-types';

export const defaultPaginationLabels: ResolvedPaginationLabels = {
    rowsPerPage: 'Rows per page',
    goTo: 'Go to',
    go: 'Go',
    of: 'of',
    first: 'First page',
    previous: 'Previous page',
    next: 'Next page',
    last: 'Last page',
    pageInput: 'Page number',
    page: (page) => `Page ${page}`,
    status: (page, totalPages) => `Page ${page} of ${totalPages}`,
    range: (start, end, totalItems) => `Showing ${start}–${end} of ${totalItems}`,
};

const createRange = (start: number, end: number): number[] =>
    end < start ? [] : Array.from({ length: end - start + 1 }, (_, index) => start + index);

const toCount = (value: number): number => Math.max(0, Math.trunc(Number.isFinite(value) ? value : 0));

export const clampPage = (page: number, totalPages: number): number => {
    const max = Math.max(1, Math.trunc(totalPages));
    const normalized = Number.isFinite(page) ? Math.trunc(page) : 1;
    return Math.min(Math.max(normalized, 1), max);
};

export const getTotalPages = (totalPages: number | undefined, totalItems: number | undefined, pageSize: number): number => {
    if (totalPages !== undefined) return Math.max(1, Math.trunc(totalPages) || 1);
    if (totalItems === undefined) return 1;
    return Math.max(1, Math.ceil(Math.max(0, totalItems) / Math.max(1, pageSize)));
};

export const getPaginationRange = (
    page: number,
    totalPages: number,
    siblingCount: number,
    boundaryCount: number,
): PaginationRangeItem[] => {
    const count = Math.max(1, Math.trunc(totalPages));
    const siblings = toCount(siblingCount);
    const boundary = toCount(boundaryCount);
    const startPages = createRange(1, Math.min(boundary, count));
    const endPages = createRange(Math.max(count - boundary + 1, boundary + 1), count);
    const siblingsStart = Math.max(Math.min(page - siblings, count - boundary - siblings * 2 - 1), boundary + 2);
    const siblingsEnd = Math.min(
        Math.max(page + siblings, boundary + siblings * 2 + 2),
        endPages.length > 0 ? endPages[0] - 2 : count - 1,
    );

    const leading: PaginationRangeItem[] =
        siblingsStart > boundary + 2 ? ['start-ellipsis'] : boundary + 1 < count - boundary ? [boundary + 1] : [];
    const trailing: PaginationRangeItem[] =
        siblingsEnd < count - boundary - 1 ? ['end-ellipsis'] : count - boundary > boundary ? [count - boundary] : [];

    return [...startPages, ...leading, ...createRange(siblingsStart, siblingsEnd), ...trailing, ...endPages];
};

export const getItemRange = (page: number, pageSize: number, totalItems: number): { start: number; end: number } => {
    if (totalItems <= 0) return { start: 0, end: 0 };
    const start = (page - 1) * pageSize + 1;
    return { start: Math.min(start, totalItems), end: Math.min(page * pageSize, totalItems) };
};

export const getPageSizeOptions = (options: number[], pageSize: number): number[] => {
    const unique = new Set(options.filter((value) => Number.isFinite(value) && value > 0));
    unique.add(pageSize);
    return Array.from(unique).sort((a, b) => a - b);
};
