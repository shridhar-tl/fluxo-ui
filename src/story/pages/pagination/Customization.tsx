import React from 'react';

import { Pagination } from '../../../components';
import type { PaginationItemRenderArgs, PaginationTotalRenderArgs } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { rowLabelStyle, stackStyle } from '../../demo-styles';
import { spanishLabels } from './pagination-story-data';

const romanNumerals: [number, string][] = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
];

const toRoman = (value: number): string => {
    let remaining = value;
    let result = '';
    romanNumerals.forEach(([amount, symbol]) => {
        while (remaining >= amount) {
            result += symbol;
            remaining -= amount;
        }
    });
    return result;
};

const renderRomanItem = ({ type, page }: PaginationItemRenderArgs): React.ReactNode => {
    if (type === 'page') return toRoman(page);
    if (type === 'previous') return '‹';
    if (type === 'next') return '›';
    if (type === 'first') return '«';
    return '»';
};

const renderChapterTotal = ({ page, totalPages }: PaginationTotalRenderArgs): React.ReactNode => (
    <span>
        Chapter <strong style={{ color: 'var(--eui-text)' }}>{page}</strong> of {totalPages}
    </span>
);

const code = `const labels = {
  rowsPerPage: 'Filas por página',
  of: 'de',
  next: 'Página siguiente',
  page: (page) => \`Página \${page}\`,
  range: (start, end, total) => \`Mostrando \${start}–\${end} de \${total}\`,
};

<Pagination totalItems={245} showTotal showPageSize showPageJump labels={labels} />

<Pagination
  totalPages={12}
  appearance="underline"
  showTotal
  renderTotal={({ page, totalPages }) => <span>Chapter {page} of {totalPages}</span>}
  renderItem={({ type, page }) => (type === 'page' ? toRoman(page) : arrows[type])}
/>`;

const Customization: React.FC = () => (
    <>
        <ComponentDemo title="Labels and custom rendering" description="Translate every visible label and accessible name with labels. Change what each button shows with renderItem, and the total readout with renderTotal.">
            <div style={stackStyle}>
                <span style={rowLabelStyle}>Translated labels</span>
                <Pagination totalItems={245} showTotal showPageSize showPageJump labels={spanishLabels} ariaLabel="Paginación" />
                <span style={rowLabelStyle}>Custom items and total</span>
                <Pagination
                    totalPages={12}
                    defaultPage={4}
                    appearance="underline"
                    showTotal
                    renderTotal={renderChapterTotal}
                    renderItem={renderRomanItem}
                    ariaLabel="Chapters"
                />
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default Customization;
