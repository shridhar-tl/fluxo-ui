import React, { useEffect, useRef, useState } from 'react';

import { Pagination, Table } from '../../../components';
import type { Column } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { stackStyle } from '../../demo-styles';
import { formatAmount, orders } from './pagination-story-data';
import type { Order } from './pagination-story-data';

const pageSize = 8;

const columns: Column[] = [
    { title: 'Order', field: 'id' },
    { title: 'Customer', field: 'customer' },
    { title: 'Amount', field: 'amount', template: (row: Order) => formatAmount(row.amount) },
];

const fetchOrders = (page: number): Promise<Order[]> =>
    new Promise((resolve) => {
        window.setTimeout(() => resolve(orders.slice((page - 1) * pageSize, page * pageSize)), 350);
    });

const code = `const [page, setPage] = useState(1);
const [rows, setRows] = useState<Order[]>([]);

useEffect(() => {
  fetchOrders(page).then((result) => {
    setRows(result);
    setLoading(false);
  });
}, [page]);

const handlePageChange = (next: number) => {
  setLoading(true);
  setPage(next);
};

<Table columns={columns} rows={rows} totalRows={rows.length} pagination={false} />
<Pagination
  page={page}
  pageSize={8}
  totalItems={totalOrders}
  showTotal
  appearance="filled"
  shape="circle"
  disabled={loading}
  onPageChange={handlePageChange}
/>`;

const ServerSide: React.FC = () => {
    const [page, setPage] = useState(1);
    const [rows, setRows] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const requestRef = useRef(0);

    useEffect(() => {
        const request = ++requestRef.current;
        fetchOrders(page).then((result) => {
            if (request !== requestRef.current) return;
            setRows(result);
            setLoading(false);
        });
        return () => {
            requestRef.current += 1;
        };
    }, [page]);

    const handlePageChange = (next: number) => {
        setLoading(true);
        setPage(next);
    };

    return (
        <>
            <ComponentDemo title="Server-side data" description="Keep the page in state, load each page when it changes, and disable the controls while a request is in flight." centered={false}>
                <div style={stackStyle}>
                    <Table columns={columns} rows={rows} totalRows={rows.length} pagination={false} isLoading={loading && rows.length === 0} expectedRows={pageSize} ariaLabel="Orders" />
                    <Pagination
                        page={page}
                        pageSize={pageSize}
                        totalItems={orders.length}
                        showTotal
                        appearance="filled"
                        shape="circle"
                        disabled={loading}
                        onPageChange={handlePageChange}
                        ariaLabel="Orders pagination"
                    />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ServerSide;
