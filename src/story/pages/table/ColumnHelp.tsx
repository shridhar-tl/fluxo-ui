import React from 'react';
import Table from '../../../components/table/Table';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { helpColumns, sampleUsers } from './table-story-data';

const code = `const columns: Column[] = [
  { title: 'Name', field: 'name', sortable: true },
  { title: 'Role', field: 'role', sortable: true, helpText: 'Access level of the user. Admins can manage members and billing.' },
  { title: 'Department', field: 'department', helpText: 'Team the user reports to, taken from the HR directory' },
  {
    title: 'Joined',
    field: 'joinDate',
    sortable: true,
    helpText: 'Date the account was created.\nInvited users count from the day they accepted the invitation.',
  },
];

<Table columns={columns} rows={data} totalRows={data.length} pagination={false} />`;

const ColumnHelp: React.FC = () => (
    <>
        <ComponentDemo
            title="Column help text"
            description="Hover or focus a header with the info icon to read what the column holds. Mount TooltipManager once at the app root."
            centered={false}
        >
            <Table columns={helpColumns} rows={sampleUsers.slice(0, 4)} totalRows={4} pagination={false} />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default ColumnHelp;
