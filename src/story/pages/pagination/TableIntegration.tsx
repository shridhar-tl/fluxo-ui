import React from 'react';

import { Table } from '../../../components';
import type { Column } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { formatAmount, orders } from './pagination-story-data';
import type { Order } from './pagination-story-data';

const columns: Column[] = [
    { title: 'Order', field: 'id', sortable: true },
    { title: 'Customer', field: 'customer', sortable: true },
    { title: 'Amount', field: 'amount', sortable: true, template: (row: Order) => formatAmount(row.amount) },
];

const code = `<Table
  columns={columns}
  rows={orders}
  totalRows={orders.length}
  rowsPerPage={5}
  rowCounts={[5, 10, 25]}
  paginationProps={{
    variant: 'pages',
    appearance: 'soft',
    showTotal: true,
    showPageJump: true,
  }}
/>`;

const TableIntegration: React.FC = () => (
    <>
        <ComponentDemo title="Inside a Table" description="Table renders Pagination in its footer. Pass paginationProps to choose the variant, appearance and extra controls; the table keeps managing the page and page size." centered={false}>
            <Table
                columns={columns}
                rows={orders}
                totalRows={orders.length}
                rowsPerPage={5}
                rowCounts={[5, 10, 25]}
                ariaLabel="Orders"
                paginationProps={{ variant: 'pages', appearance: 'soft', showTotal: true, showPageJump: true }}
            />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default TableIntegration;
