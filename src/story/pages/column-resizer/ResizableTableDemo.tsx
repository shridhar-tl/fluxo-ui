import React, { useState } from 'react';

import { ColumnResizer } from '../../../components';
import { cellStyle, headerCellStyle, storyColumns, storyIssues } from './column-resizer-story-data';

interface ResizableTableDemoProps {
    initialWidths?: Record<string, number>;
    minWidth?: number;
    maxWidth?: number;
    allowReset?: boolean;
    onWidthsChange?: (widths: Record<string, number>) => void;
}

const widthStyle = (width: number | undefined): React.CSSProperties =>
    width ? { width, minWidth: width, maxWidth: width } : {};

const ResizableTableDemo: React.FC<ResizableTableDemoProps> = ({ initialWidths = {}, minWidth, maxWidth, allowReset, onWidthsChange }) => {
    const [widths, setWidths] = useState<Record<string, number>>(initialWidths);

    const setWidth = (id: string, width: number | null, commit: boolean) => {
        setWidths((prev) => {
            const next = { ...prev };
            if (width === null) delete next[id];
            else next[id] = width;
            if (commit) onWidthsChange?.(next);
            return next;
        });
    };

    return (
        <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', fontSize: 13, minWidth: '100%' }}>
                <thead>
                    <tr>
                        {storyColumns.map((column) => (
                            <th key={column.id} style={{ ...headerCellStyle, ...widthStyle(widths[column.id]) }}>
                                {column.label}
                                <ColumnResizer
                                    label={`Resize ${column.label} column`}
                                    minWidth={minWidth}
                                    maxWidth={maxWidth}
                                    onResize={(width) => setWidth(column.id, width, false)}
                                    onResizeEnd={(width) => setWidth(column.id, width, true)}
                                    onReset={allowReset ? () => setWidth(column.id, null, true) : undefined}
                                />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {storyIssues.map((issue) => (
                        <tr key={issue.key}>
                            {storyColumns.map((column) => (
                                <td key={column.id} style={{ ...cellStyle, ...widthStyle(widths[column.id]) }}>
                                    {issue[column.id as keyof typeof issue]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ResizableTableDemo;
