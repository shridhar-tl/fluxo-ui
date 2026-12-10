import React, { useCallback, useMemo } from 'react';

import { TreeTable } from '../../../../components/tree-table';
import type { TreeTableColumn, TreeTableSort } from '../../../../components/tree-table';
import { formatBytes, formatShare } from './report-format';
import type { ReportRow } from './report-model';

interface ReportTableProps {
    rows: ReportRow[];
    locale: string;
    caption: string;
    nameTitle: string;
    detailTitle: string;
    filterText: string;
    selectedModuleId: number | null;
    onSelectModule: (moduleId: number) => void;
    renderDetail?: (row: ReportRow) => React.ReactNode;
    height?: number;
}

const defaultSort: TreeTableSort[] = [{ key: 'size', direction: 'desc' }];

const rowKey = (row: ReportRow): string => row.id;

export const ReportTable: React.FC<ReportTableProps> = ({
    rows,
    locale,
    caption,
    nameTitle,
    detailTitle,
    filterText,
    selectedModuleId,
    onSelectModule,
    renderDetail,
    height = 520,
}) => {
    const columns = useMemo<TreeTableColumn<ReportRow>[]>(
        () => [
            { key: 'name', title: nameTitle, minWidth: 240, sortable: true },
            {
                key: 'detail',
                title: detailTitle,
                minWidth: 180,
                hideBelow: 'md',
                cell: renderDetail ? (context) => renderDetail(context.row) : undefined,
            },
            {
                key: 'size',
                title: 'Size',
                width: 130,
                align: 'right',
                sortable: true,
                format: (value) => formatBytes(Number(value), locale),
            },
            {
                key: 'share',
                title: 'Share',
                width: 100,
                align: 'right',
                sortable: true,
                hideBelow: 'sm',
                format: (value) => formatShare(Number(value), locale),
            },
        ],
        [detailTitle, locale, nameTitle, renderDetail],
    );

    const selectedKeys = useMemo(() => {
        const keys = new Set<string>();
        if (selectedModuleId === null) return keys;
        const visit = (list: ReportRow[]) => {
            for (const row of list) {
                if (row.moduleId === selectedModuleId) keys.add(row.id);
                if (row.children) visit(row.children);
            }
        };
        visit(rows);
        return keys;
    }, [rows, selectedModuleId]);

    const handleRowClick = useCallback(
        (row: ReportRow) => {
            if (row.moduleId !== null) onSelectModule(row.moduleId);
        },
        [onSelectModule],
    );

    return (
        <TreeTable<ReportRow>
            data={rows}
            columns={columns}
            rowKey={rowKey}
            defaultSort={defaultSort}
            filterText={filterText}
            selectionMode="single"
            selectedKeys={selectedKeys}
            onRowClick={handleRowClick}
            expandOnRowClick
            showGuides
            size="sm"
            height={height}
            caption={caption}
            emptyMessage="Nothing matches the filter"
        />
    );
};
