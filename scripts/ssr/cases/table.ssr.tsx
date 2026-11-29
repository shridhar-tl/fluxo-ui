import Table from '../../../src/components/table/Table';
import type { SsrSuite } from '../ssr-harness';

export const tableSsr: SsrSuite = {
    component: 'Table',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Table columns={[{ title: 'Name', field: 'name' }, { title: 'Role', field: 'role' }]} rows={[{ name: 'Ada', role: 'Engineer' }, { name: 'Alan', role: 'Scientist' }]} totalRows={2} />,
            contains: ['eui-table-container'],
        },
    ],
};
