import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import ResizableTableDemo from './ResizableTableDemo';

const code = `import { ColumnResizer } from 'fluxo-ui';

<th style={{ position: 'relative', width, minWidth: width, maxWidth: width }}>
    Summary
    <ColumnResizer
        label="Resize Summary column"
        onResize={setWidth}
        onResizeEnd={saveWidth}
    />
</th>`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Resizable table columns"
            description="Drag the right edge of any header, or focus the handle with Tab and use the arrow keys (hold Shift for bigger steps)."
        >
            <ResizableTableDemo />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
