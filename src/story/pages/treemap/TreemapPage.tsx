import React from 'react';

import treemapPropsJson from '../../../components/treemap/Treemap.props.json';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import Appearances from './Appearances';
import BasicUsage from './BasicUsage';
import ColorModes from './ColorModes';
import CustomRendering from './CustomRendering';
import DrillDown from './DrillDown';
import EdgeCases from './EdgeCases';
import Interactive from './Interactive';
import LabelsAndFormatting from './LabelsAndFormatting';
import LayoutAlgorithms from './LayoutAlgorithms';
import NestedGroups from './NestedGroups';

const { treemapProps, treemapNodeProps, treemapNodeInfoProps, treemapCellRenderContextProps } = treemapPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Share of a whole' },
    { id: 'layouts', title: 'Layouts', description: 'Tiling and order' },
    { id: 'appearances', title: 'Appearances', description: 'Six styles' },
    { id: 'colors', title: 'Color Modes', description: 'Palettes and scales' },
    { id: 'hierarchy', title: 'Hierarchy', description: 'Nested or leaves' },
    { id: 'drill-down', title: 'Drill Down', description: 'Zoom into branches' },
    { id: 'labels', title: 'Labels', description: 'Labels and remainder' },
    { id: 'interactive', title: 'Interactive', description: 'Selection and events' },
    { id: 'custom', title: 'Custom Cells', description: 'renderCell, getColor' },
    { id: 'edge-cases', title: 'Edge Cases', description: 'Messy data' },
    { id: 'keyboard', title: 'Keyboard', description: 'Shortcuts' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API' },
];

const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: 'basic-usage', title: 'Basic Usage', content: <BasicUsage /> },
    { id: 'layouts', title: 'Layout Algorithms', content: <LayoutAlgorithms /> },
    { id: 'appearances', title: 'Appearances & Sizes', content: <Appearances /> },
    { id: 'colors', title: 'Color Modes, Schemes & Legend', content: <ColorModes /> },
    { id: 'hierarchy', title: 'Nested Groups & Depth', content: <NestedGroups /> },
    { id: 'drill-down', title: 'Drill Down', content: <DrillDown /> },
    { id: 'labels', title: 'Labels, Formatting & Unallocated Space', content: <LabelsAndFormatting /> },
    { id: 'interactive', title: 'Selection, Events & Tooltips', content: <Interactive /> },
    { id: 'custom', title: 'Custom Cells & Colors', content: <CustomRendering /> },
    { id: 'edge-cases', title: 'Edge Cases', content: <EdgeCases /> },
];

const keyboardCode = `Tab                 Move focus into or out of the treemap
Arrow keys          Move to the nearest tile at the same level
Home / End          First / last tile at the same level
Enter               Drill into a group, or select a tile
Space               Select a tile (when selectionMode is set)
Escape              Close the tooltip, then move up to the parent group or level
Backspace           Zoom out one level`;

const TreemapPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Treemap
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                Show hierarchical data as nested tiles sized by value. Five tiling algorithms, six appearances, category, depth, sequential and
                diverging color modes, drill-down with a breadcrumb, selection, tooltips, legends, custom cells and full keyboard and screen reader
                support. No chart library required.
            </p>
        </div>

        {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-8">
                <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                    {section.title}
                </h2>
                {section.content}
            </section>
        ))}

        <section id="keyboard" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Keyboard
            </h2>
            <CodeBlock code={keyboardCode} language="text" />
        </section>

        <section id="import" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Import
            </h2>
            <CodeBlock code={'import { Treemap } from \'fluxo-ui\';\nimport type { TreemapNode, TreemapNodeInfo, TreemapProps } from \'fluxo-ui\';'} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Props
            </h2>
            <PropsTable props={treemapProps} />
            <h3 className="text-lg font-semibold mt-8 mb-3" style={headingStyle}>
                TreemapNode
            </h3>
            <PropsTable props={treemapNodeProps} />
            <h3 className="text-lg font-semibold mt-8 mb-3" style={headingStyle}>
                TreemapNodeInfo
            </h3>
            <PropsTable props={treemapNodeInfoProps} />
            <h3 className="text-lg font-semibold mt-8 mb-3" style={headingStyle}>
                TreemapCellRenderContext
            </h3>
            <PropsTable props={treemapCellRenderContextProps} />
        </section>
    </PageLayout>
);

export default TreemapPage;
