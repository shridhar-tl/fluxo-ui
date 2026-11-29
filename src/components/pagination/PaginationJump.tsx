import React, { useCallback, useState } from 'react';

import { NumericInput } from '../NumericInput';
import type { PaginationSize, ResolvedPaginationLabels } from './pagination-types';
import { clampPage } from './pagination-utils';

interface PaginationJumpProps {
    page: number;
    totalPages: number;
    inline: boolean;
    size: PaginationSize;
    disabled: boolean;
    labels: ResolvedPaginationLabels;
    onJump: (page: number) => void;
}

interface PageDraft {
    basePage: number;
    value: number | undefined;
}

const PaginationJump: React.FC<PaginationJumpProps> = ({ page, totalPages, inline, size, disabled, labels, onJump }) => {
    const [edit, setEdit] = useState<PageDraft | null>(null);
    const draft = edit && edit.basePage === page ? edit.value : inline ? page : undefined;

    const commit = useCallback(() => {
        setEdit(null);
        if (draft === undefined) return;
        const target = clampPage(draft, totalPages);
        if (target !== page) onJump(target);
    }, [draft, page, totalPages, onJump]);

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            commit();
        },
        [commit],
    );

    const input = (
        <NumericInput
            className="eui-pagination-jump-input"
            size={size}
            value={draft}
            min={1}
            max={totalPages}
            maxDecimals={0}
            disabled={disabled}
            aria-label={labels.pageInput}
            onChange={(event) => setEdit({ basePage: page, value: event.value })}
            onKeyDown={handleKeyDown}
            onBlur={inline ? commit : undefined}
        />
    );

    if (inline) {
        return (
            <li className="eui-pagination-cell eui-pagination-cell-jump">
                <div className="eui-pagination-jump eui-pagination-jump-inline">
                    {input}
                    <span className="eui-pagination-jump-total" aria-hidden="true">
                        {labels.of} {totalPages}
                    </span>
                </div>
            </li>
        );
    }

    return (
        <div className="eui-pagination-jump">
            <span className="eui-pagination-jump-label" aria-hidden="true">
                {labels.goTo}
            </span>
            {input}
            <button
                type="button"
                className="eui-pagination-item eui-pagination-jump-button"
                disabled={disabled || draft === undefined}
                onClick={commit}
            >
                {labels.go}
            </button>
        </div>
    );
};

export { PaginationJump };
