import React, { useState } from 'react';

import { InputSwitch, Pagination, SelectButton } from '../../../components';
import type { PaginationAlign } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, rowStyle, stackStyle } from '../../demo-styles';
import { alignItems } from './pagination-story-data';

const totalItems = 245;

const Toolbar: React.FC = () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [align, setAlign] = useState<PaginationAlign>('between');
    const [showTotal, setShowTotal] = useState(true);
    const [showPageSize, setShowPageSize] = useState(true);
    const [showPageJump, setShowPageJump] = useState(true);
    const [showFirstLast, setShowFirstLast] = useState(true);

    const code = `<Pagination
  page={page}
  pageSize={pageSize}
  totalItems={${totalItems}}
  align="${align}"
  showTotal={${showTotal}}
  showPageSize={${showPageSize}}
  showPageJump={${showPageJump}}
  showFirstLast={${showFirstLast}}
  onPageChange={setPage}
  onPageSizeChange={(size, firstPage) => {
    setPageSize(size);
    setPage(firstPage);
  }}
/>`;

    return (
        <>
            <ComponentDemo title="Total, page size and page jump" description="Turn on the item range, the page size selector and a 'Go to' input. Changing the page size returns to the first page.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <InputSwitch label="Total" checked={showTotal} onChange={(event) => setShowTotal(Boolean(event.value))} />
                        <InputSwitch label="Page size" checked={showPageSize} onChange={(event) => setShowPageSize(Boolean(event.value))} />
                        <InputSwitch label="Page jump" checked={showPageJump} onChange={(event) => setShowPageJump(Boolean(event.value))} />
                        <InputSwitch label="First / last" checked={showFirstLast} onChange={(event) => setShowFirstLast(Boolean(event.value))} />
                    </div>
                    <SelectButton items={alignItems} value={align} onChange={(event) => setAlign(event.value as PaginationAlign)} ariaLabel="Alignment" />
                    <Pagination
                        page={page}
                        pageSize={pageSize}
                        pageSizeOptions={[10, 25, 50, 100]}
                        totalItems={totalItems}
                        align={align}
                        showTotal={showTotal}
                        showPageSize={showPageSize}
                        showPageJump={showPageJump}
                        showFirstLast={showFirstLast}
                        ariaLabel="Results pagination"
                        onPageChange={setPage}
                        onPageSizeChange={(size, firstPage) => {
                            setPageSize(size);
                            setPage(firstPage);
                        }}
                    />
                    <div style={readoutStyle}>
                        page: {page} · pageSize: {pageSize} · totalPages: {Math.ceil(totalItems / pageSize)}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Toolbar;
