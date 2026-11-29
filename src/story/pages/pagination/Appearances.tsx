import React, { useState } from 'react';

import { Pagination, SelectButton } from '../../../components';
import type { PaginationShape, PaginationSize } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { appearanceItems, shapeItems, sizeItems } from './pagination-story-data';

const itemRowStyle: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem 1rem' };
const descriptionStyle: React.CSSProperties = { color: 'var(--eui-text-muted)', fontSize: '0.75rem' };

const Appearances: React.FC = () => {
    const [shape, setShape] = useState<PaginationShape>('rounded');
    const [size, setSize] = useState<PaginationSize>('md');

    const code = appearanceItems
        .map((item) => `<Pagination appearance="${item.value}" shape="${shape}" size="${size}" defaultPage={5} totalPages={10} />`)
        .join('\n');

    return (
        <>
            <ComponentDemo title="Number styles" description="Six appearances for page numbers, each combinable with three shapes and three sizes. Every style follows the active theme in light and dark mode.">
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <SelectButton items={shapeItems} value={shape} onChange={(event) => setShape(event.value as PaginationShape)} ariaLabel="Shape" />
                        <SelectButton items={sizeItems} value={size} onChange={(event) => setSize(event.value as PaginationSize)} ariaLabel="Size" />
                    </div>
                    {appearanceItems.map((item) => (
                        <div key={item.value} style={itemRowStyle}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: '11rem' }}>
                                <span style={rowLabelStyle}>{item.label}</span>
                                <span style={descriptionStyle}>{item.description}</span>
                            </div>
                            <div style={{ flex: '1 1 20rem', minWidth: 0 }}>
                                <Pagination
                                    appearance={item.value}
                                    shape={shape}
                                    size={size}
                                    defaultPage={5}
                                    totalPages={10}
                                    align="start"
                                    ariaLabel={`${item.label} pagination`}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default Appearances;
