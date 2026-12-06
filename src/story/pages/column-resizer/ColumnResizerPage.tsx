import React from 'react';

import { CodeBlock } from '../../CodeBlock';
import type { FeatureItem } from '../../FeatureCard';
import { FeatureGrid } from '../../FeatureCard';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import _ColumnResizer_props_json from './../../../components/column-resizer/ColumnResizer.props.json';
import BasicUsage from './BasicUsage';
import LimitsAndReset from './LimitsAndReset';

const { columnResizerProps } = _ColumnResizer_props_json;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Resize table columns' },
    { id: 'limits-reset', title: 'Limits & Reset', description: 'Min, max and double-click reset' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API reference' },
    { id: 'features', title: 'Features', description: 'Feature summary' },
];

const features: FeatureItem[] = [
    { title: 'Any header cell', description: 'Place it inside a positioned header cell of any table or grid.', icon: 'M3 3h18v18H3zM3 9h18M9 3v18' },
    { title: 'Live and final widths', description: 'onResize runs once per frame while dragging; onResizeEnd gives the width to save.', icon: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4' },
    { title: 'Keyboard support', description: 'Arrow keys resize the column, Shift moves in bigger steps.', icon: 'M4 6h16v12H4zM8 10h.01M12 10h.01M16 10h.01M8 14h8' },
    { title: 'Width limits', description: 'minWidth and maxWidth keep the column within a sensible range.', icon: 'M4 12h16M4 8v8M20 8v8' },
    { title: 'Reset', description: 'Double-click the handle to return the column to its natural width.', icon: 'M4 4v6h6M20 20v-6h-6M5 14a7 7 0 0012 3M19 10A7 7 0 007 7' },
    { title: 'Works with draggable headers', description: 'Dragging the handle never starts a drag of the header it sits in.', icon: 'M9 5h2v2H9zm4 0h2v2h-2zM9 11h2v2H9zm4 0h2v2h-2zM9 17h2v2H9zm4 0h2v2h-2z' },
];

const headingStyle: React.CSSProperties = { color: 'var(--eui-text)' };
const subtleStyle: React.CSSProperties = { color: 'var(--eui-text-muted)' };

const ColumnResizerPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>Column Resizer</h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                A drag handle for the edge of a table header cell. Users drag it, or use the arrow keys, to make a column wider or narrower.
            </p>
        </div>

        <section id="basic-usage" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Basic Usage</h2>
            <BasicUsage />
        </section>

        <section id="limits-reset" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Limits &amp; Reset</h2>
            <LimitsAndReset />
        </section>

        <section id="import" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Import</h2>
            <CodeBlock code={'import { ColumnResizer } from \'fluxo-ui\';\nimport type { ColumnResizerProps } from \'fluxo-ui\';'} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>Props</h2>
            <PropsTable props={columnResizerProps} />
        </section>

        <section id="features" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-6" style={headingStyle}>Features</h2>
            <FeatureGrid features={features} />
        </section>
    </PageLayout>
);

export default ColumnResizerPage;
