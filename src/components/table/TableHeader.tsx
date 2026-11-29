import React from 'react';

import classNames from 'classnames';

import { ChevronDownIcon, ChevronUpIcon, InfoIcon, SortIcon } from '../../assets/icons';
import { useStableId } from '../../hooks/useStableId';
import Tooltip from '../tooltip/Tooltip';
import { Column } from './table-types';

type TableHeaderProps = {
    columns: Column[];
    sortColumn?: Column;
    sortAsc: boolean;
    onSort?: (col: Column) => void;
};

const hideColClass = (hideBelow: Column['hideBelow']) => {
    if (!hideBelow) return null;
    return {
        'eui-table-col-hidden': true,
        'eui-table-col-xs': hideBelow === 'xs',
        'eui-table-col-sm': hideBelow === 'sm',
        'eui-table-col-md': hideBelow === 'md',
        'eui-table-col-lg': hideBelow === 'lg' || hideBelow === 'mlg',
        'eui-table-col-xl': hideBelow === 'xl',
        'eui-table-col-2xl': hideBelow === '2xl' || hideBelow === '3xl',
    };
};

const SortIndicator: React.FC<{ ariaSort: 'ascending' | 'descending' | 'none' }> = ({ ariaSort }) => (
    <span className="eui-table-sort-icon" aria-hidden="true">
        {ariaSort === 'ascending' && <ChevronUpIcon />}
        {ariaSort === 'descending' && <ChevronDownIcon />}
        {ariaSort === 'none' && <SortIcon />}
    </span>
);

const HelpIndicator = () => (
    <span className="eui-table-th-help" aria-hidden="true">
        <InfoIcon />
    </span>
);

const TableHeader = ({ columns, sortColumn, sortAsc, onSort }: TableHeaderProps) => {
    const idPrefix = useStableId();
    return (
        <thead className="eui-table-header">
            <tr>
                {columns.map((col, index) => {
                    const isSorted = !!col.sortable && sortColumn?.field === col.field;
                    const ariaSort: 'ascending' | 'descending' | 'none' = isSorted ? (sortAsc ? 'ascending' : 'descending') : 'none';
                    const hasHelp = col.helpText !== undefined && col.helpText !== null && col.helpText !== '';
                    const helpId = hasHelp ? `eui-table-help-${idPrefix}-${index}` : undefined;
                    const headerInner = col.sortable ? (
                        <button
                            type="button"
                            className="eui-table-th-sort-btn"
                            onClick={() => onSort?.(col)}
                            aria-label={`Sort by ${col.title}${isSorted ? (sortAsc ? ', currently ascending' : ', currently descending') : ''}`}
                            aria-describedby={helpId}
                        >
                            <span>{col.title}</span>
                            {hasHelp && <HelpIndicator />}
                            <SortIndicator ariaSort={ariaSort} />
                            {isSorted && <span className="eui-visually-hidden">{sortAsc ? '(sorted ascending)' : '(sorted descending)'}</span>}
                        </button>
                    ) : hasHelp ? (
                        <span className="eui-table-th-label" tabIndex={0} aria-describedby={helpId}>
                            <span>{col.title}</span>
                            <HelpIndicator />
                        </span>
                    ) : (
                        <span>{col.title}</span>
                    );
                    return (
                        <th
                            key={index}
                            scope="col"
                            aria-sort={col.sortable ? ariaSort : undefined}
                            className={classNames(
                                {
                                    'eui-table-th-sortable': col.sortable,
                                    'eui-table-th-sorted': isSorted,
                                    'eui-table-th-with-help': hasHelp,
                                    ...hideColClass(col.hideBelow),
                                },
                                col.headerClassName,
                            )}
                        >
                            {hasHelp ? (
                                <>
                                    <Tooltip title={col.title} content={col.helpText} placement="bottomRight" showDelay={150} timeout={150}>
                                        <span className="eui-table-th-content">{headerInner}</span>
                                    </Tooltip>
                                    <span id={helpId} className="eui-visually-hidden">
                                        {col.helpText}
                                    </span>
                                </>
                            ) : (
                                headerInner
                            )}
                        </th>
                    );
                })}
            </tr>
        </thead>
    );
};

export default TableHeader;
