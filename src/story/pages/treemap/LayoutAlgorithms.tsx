import React, { useState } from 'react';

import { Treemap } from '../../../charts';
import type { TreemapLayout } from '../../../charts';
import { SelectButton } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, rowStyle, stackStyle } from '../../demo-styles';
import { layoutOptions, regionalSales, sortOptions } from './treemap-story-data';

type SortOption = 'desc' | 'asc' | 'none';

const LayoutAlgorithms: React.FC = () => {
    const [layout, setLayout] = useState<TreemapLayout>('squarified');
    const [sort, setSort] = useState<SortOption>('desc');

    const code = `<Treemap
    data={sales}
    layout="${layout}"
    sort="${sort}"
    height={380}
/>`;

    return (
        <>
            <ComponentDemo
                title="Tiling algorithms and order"
                description="Squarified keeps tiles close to square for easy comparison. Binary balances both halves, slice and dice keep the data order readable as rows or columns, slice & dice alternates per level."
            >
                <div style={stackStyle}>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Layout</span>
                        <SelectButton items={layoutOptions} value={layout} onChange={(event) => setLayout(event.value as TreemapLayout)} ariaLabel="Layout algorithm" />
                    </div>
                    <div style={rowStyle}>
                        <span style={rowLabelStyle}>Sort</span>
                        <SelectButton items={sortOptions} value={sort} onChange={(event) => setSort(event.value as SortOption)} ariaLabel="Sort order" />
                    </div>
                    <Treemap data={regionalSales} layout={layout} sort={sort} height={380} valueLabel="Units" rootLabel="All regions" />
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LayoutAlgorithms;
