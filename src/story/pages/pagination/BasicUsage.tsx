import React, { useState } from 'react';

import { Pagination } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';

const code = `import { Pagination } from 'fluxo-ui';

const [page, setPage] = useState(1);

<Pagination page={page} totalPages={20} onPageChange={setPage} />`;

const BasicUsage: React.FC = () => {
    const [page, setPage] = useState(1);
    return (
        <>
            <ComponentDemo title="Numbered pages" description="Pass the current page, the number of pages and a change handler. Pages collapse into ellipses around the current page.">
                <div style={stackStyle}>
                    <Pagination page={page} totalPages={20} onPageChange={setPage} align="center" />
                    <div style={readoutStyle}>Current page: {page} of 20</div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default BasicUsage;
