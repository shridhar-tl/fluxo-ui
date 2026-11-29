import React, { useCallback, useEffect, useMemo, useRef } from 'react';

import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, MoreHorizontalIcon } from '../../assets/icons';
import type {
    PaginationItemRenderArgs,
    PaginationSize,
    PaginationVariant,
    ResolvedPaginationLabels,
} from './pagination-types';
import { getPaginationRange } from './pagination-utils';
import { PaginationButton } from './PaginationButton';
import { PaginationJump } from './PaginationJump';

type FocusMode = 'restore' | 'current';

interface PaginationListProps {
    variant: PaginationVariant;
    page: number;
    totalPages: number;
    siblingCount: number;
    boundaryCount: number;
    showFirstLast: boolean;
    showPrevNext: boolean;
    keyboardNavigation: boolean;
    disabled: boolean;
    size: PaginationSize;
    labels: ResolvedPaginationLabels;
    renderItem?: (args: PaginationItemRenderArgs) => React.ReactNode;
    onPageChange: (page: number) => void;
}

const keyTargets: Record<string, (page: number, totalPages: number) => number> = {
    ArrowLeft: (page) => page - 1,
    ArrowRight: (page) => page + 1,
    Home: () => 1,
    End: (_, totalPages) => totalPages,
};

const isFocusable = (element: HTMLButtonElement): boolean => !element.disabled && element.getClientRects().length > 0;

const PaginationList: React.FC<PaginationListProps> = ({
    variant,
    page,
    totalPages,
    siblingCount,
    boundaryCount,
    showFirstLast,
    showPrevNext,
    keyboardNavigation,
    disabled,
    size,
    labels,
    renderItem,
    onPageChange,
}) => {
    const listRef = useRef<HTMLUListElement>(null);
    const focusModeRef = useRef<FocusMode | null>(null);
    const isFirst = page <= 1;
    const isLast = page >= totalPages;
    const showNumbers = variant === 'pages' || variant === 'dots';

    const range = useMemo(
        () => (showNumbers ? getPaginationRange(page, totalPages, siblingCount, boundaryCount) : []),
        [showNumbers, page, totalPages, siblingCount, boundaryCount],
    );

    useEffect(() => {
        const mode = focusModeRef.current;
        focusModeRef.current = null;
        const list = listRef.current;
        if (!mode || !list) return;
        const active = document.activeElement;
        const focusIsInList = active !== null && list.contains(active);
        if (!focusIsInList && active !== null && active !== document.body) return;
        const current = list.querySelector<HTMLButtonElement>('button[aria-current="page"]');
        if (mode === 'current' && current && isFocusable(current)) {
            current.focus();
            return;
        }
        if (active instanceof HTMLButtonElement && focusIsInList && isFocusable(active)) return;
        const fallback =
            current && isFocusable(current)
                ? current
                : Array.from(list.querySelectorAll<HTMLButtonElement>('button')).find(isFocusable);
        fallback?.focus();
    }, [page]);

    const handleSelect = useCallback(
        (target: number) => {
            if (target === page) return;
            focusModeRef.current = 'restore';
            onPageChange(target);
        },
        [page, onPageChange],
    );

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLUListElement>) => {
            if (!keyboardNavigation || disabled) return;
            if (!(event.target instanceof HTMLButtonElement)) return;
            const resolve = keyTargets[event.key];
            if (!resolve) return;
            event.preventDefault();
            const target = Math.min(Math.max(resolve(page, totalPages), 1), totalPages);
            if (target === page) return;
            focusModeRef.current = 'current';
            onPageChange(target);
        },
        [keyboardNavigation, disabled, page, totalPages, onPageChange],
    );

    return (
        <ul ref={listRef} className="eui-pagination-list" onKeyDown={handleKeyDown}>
            {showFirstLast && (
                <PaginationButton type="first" page={1} label={labels.first} disabled={disabled || isFirst} onSelect={handleSelect} renderItem={renderItem}>
                    <ChevronsLeftIcon className="eui-pagination-icon" aria-hidden="true" focusable="false" />
                </PaginationButton>
            )}
            {showPrevNext && (
                <PaginationButton type="previous" page={page - 1} label={labels.previous} disabled={disabled || isFirst} onSelect={handleSelect} renderItem={renderItem}>
                    <ChevronLeftIcon className="eui-pagination-icon" aria-hidden="true" focusable="false" />
                </PaginationButton>
            )}
            {range.map((item) =>
                typeof item === 'number' ? (
                    <PaginationButton
                        key={item}
                        type="page"
                        page={item}
                        label={labels.page(item)}
                        selected={item === page}
                        disabled={disabled}
                        onSelect={handleSelect}
                        renderItem={renderItem}
                    >
                        {variant === 'dots' ? <span className="eui-pagination-dot" aria-hidden="true" /> : item}
                    </PaginationButton>
                ) : (
                    <li key={item} className="eui-pagination-cell eui-pagination-ellipsis" aria-hidden="true">
                        <MoreHorizontalIcon className="eui-pagination-icon" focusable="false" />
                    </li>
                ),
            )}
            {variant === 'pages' && (
                <li className="eui-pagination-cell eui-pagination-mobile-status" aria-hidden="true">
                    {page} / {totalPages}
                </li>
            )}
            {variant === 'simple' && (
                <li className="eui-pagination-cell eui-pagination-status">
                    {page} {labels.of} {totalPages}
                </li>
            )}
            {variant === 'compact' && (
                <PaginationJump inline page={page} totalPages={totalPages} size={size} disabled={disabled} labels={labels} onJump={onPageChange} />
            )}
            {showPrevNext && (
                <PaginationButton type="next" page={page + 1} label={labels.next} disabled={disabled || isLast} onSelect={handleSelect} renderItem={renderItem}>
                    <ChevronRightIcon className="eui-pagination-icon" aria-hidden="true" focusable="false" />
                </PaginationButton>
            )}
            {showFirstLast && (
                <PaginationButton type="last" page={totalPages} label={labels.last} disabled={disabled || isLast} onSelect={handleSelect} renderItem={renderItem}>
                    <ChevronsRightIcon className="eui-pagination-icon" aria-hidden="true" focusable="false" />
                </PaginationButton>
            )}
        </ul>
    );
};

export { PaginationList };
