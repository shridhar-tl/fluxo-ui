import React, { useState } from 'react';

import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import ResizableTableDemo from './ResizableTableDemo';

const code = `<ColumnResizer
    label="Resize Summary column"
    minWidth={60}
    maxWidth={480}
    onResize={setWidth}
    onResizeEnd={saveWidth}
    onReset={clearWidth}
/>`;

const formatWidths = (widths: Record<string, number>) =>
    Object.keys(widths).length ? Object.entries(widths).map(([id, width]) => `${id}: ${width}px`).join(', ') : 'Natural widths';

const LimitsAndReset: React.FC = () => {
    const [saved, setSaved] = useState<Record<string, number>>({ summary: 220 });

    return (
        <>
            <ComponentDemo
                title="Limits and reset"
                description="Columns stay between 60px and 480px. Double-click a handle to give the column back its natural width."
            >
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <ResizableTableDemo initialWidths={saved} minWidth={60} maxWidth={480} allowReset onWidthsChange={setSaved} />
                    <div
                        style={{
                            fontSize: 13,
                            padding: '8px 12px',
                            borderRadius: 6,
                            background: 'var(--eui-bg-subtle)',
                            color: 'var(--eui-text-muted)',
                        }}
                        aria-live="polite"
                    >
                        Saved widths: {formatWidths(saved)}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LimitsAndReset;
