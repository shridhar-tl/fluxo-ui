import { PivotTable } from '../../../src/components/pivot-table';
import type { SsrSuite } from '../ssr-harness';

export const pivotTableSsr: SsrSuite = {
    component: 'PivotTable',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <PivotTable data={[{ region: 'EU', product: 'A', sales: 10 }, { region: 'US', product: 'A', sales: 20 }, { region: 'EU', product: 'B', sales: 5 }]} config={{ rows: ['region'], columns: ['product'], values: [{ field: 'sales', label: 'Sales', aggregateFunction: 'sum' }] }} />,
            contains: ['eui-pivot-table-container'],
        },
    ],
};
