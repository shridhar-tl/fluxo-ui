import React from 'react';

import { Pagination } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, stackStyle } from '../../demo-styles';
import { variantItems } from './pagination-story-data';

const rowStyle: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem 1rem' };

const code = `<Pagination variant="pages" defaultPage={6} totalPages={12} />
<Pagination variant="simple" defaultPage={6} totalPages={12} />
<Pagination variant="compact" defaultPage={6} totalPages={12} />
<Pagination variant="dots" defaultPage={6} totalPages={12} />`;

const Variants: React.FC = () => (
    <>
        <ComponentDemo title="Layout variants" description="Use 'pages' for numbered pages, 'simple' for a short '6 of 12' readout, 'compact' for an editable page number, and 'dots' for carousels and wizards.">
            <div style={stackStyle}>
                {variantItems.map((item) => (
                    <div key={item.value} style={rowStyle}>
                        <span style={rowLabelStyle}>{item.label}</span>
                        <div style={{ flex: '1 1 18rem', minWidth: 0 }}>
                            <Pagination variant={item.value} defaultPage={6} totalPages={12} align="start" ariaLabel={`${item.label} pagination`} />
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

export default Variants;
