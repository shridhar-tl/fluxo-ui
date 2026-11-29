import React, { useMemo } from 'react';

import { useStableId } from '../../hooks/useStableId';
import { Dropdown } from '../Dropdown';
import type { PaginationSize } from './pagination-types';
import { getPageSizeOptions } from './pagination-utils';

interface PaginationPageSizeProps {
    pageSize: number;
    options: number[];
    label: string;
    size: PaginationSize;
    disabled: boolean;
    onChange: (pageSize: number) => void;
}

const PaginationPageSize: React.FC<PaginationPageSizeProps> = ({ pageSize, options, label, size, disabled, onChange }) => {
    const labelId = useStableId('eui-pagination-size');
    const items = useMemo(
        () => getPageSizeOptions(options, pageSize).map((value) => ({ label: String(value), value })),
        [options, pageSize],
    );

    return (
        <div className="eui-pagination-size">
            <span id={labelId} className="eui-pagination-size-label">
                {label}
            </span>
            <Dropdown
                className="eui-pagination-size-select"
                value={pageSize}
                options={items}
                showClear={false}
                size={size}
                disabled={disabled}
                ariaLabelledBy={labelId}
                onChange={(event) => {
                    const next = Number(event.value);
                    if (Number.isFinite(next) && next > 0 && next !== pageSize) onChange(next);
                }}
            />
        </div>
    );
};

export { PaginationPageSize };
