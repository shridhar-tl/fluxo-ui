import React from 'react';
import flowDesignerPropsJson from '../../../components/flow-designer/FlowDesigner.props.json';
import { CodeBlock } from '../../CodeBlock';
import type { FeatureItem } from '../../FeatureCard';
import { FeatureGrid } from '../../FeatureCard';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import BasicUsage from './BasicUsage';
import ChatbotFlow from './ChatbotFlow';
import ConnectionRules from './ConnectionRules';
import ConversationReplay from './ConversationReplay';
import CustomNodes from './CustomNodes';
import EdgeStyles from './EdgeStyles';
import HorizontalFlow from './HorizontalFlow';
import ImperativeApi from './ImperativeApi';
import PipelineLayout from './PipelineLayout';

const { designerProps, nodeTypeProps, fieldProps, nodeProps, edgeProps, portProps, handleMethods } = flowDesignerPropsJson;

const sectionNavItems: SectionNavItem[] = [
    { id: 'overview', title: 'Overview', description: 'Introduction' },
    { id: 'basic-usage', title: 'Free Canvas', description: 'Place and connect steps anywhere' },
    { id: 'pipeline', title: 'Pipeline Layout', description: 'Automatic layout with + buttons' },
    { id: 'chatbot', title: 'Chatbot Builder', description: 'Options, API branches and live checks' },
    { id: 'horizontal', title: 'Left to Right', description: 'Horizontal direction' },
    { id: 'edge-styles', title: 'Lines & Canvas', description: 'Line styles and backgrounds' },
    { id: 'custom-nodes', title: 'Custom Steps', description: 'Custom content and theme' },
    { id: 'replay', title: 'Highlighted Path', description: 'Read-only replay' },
    { id: 'rules', title: 'Rules & Checks', description: 'Connection rules and validation' },
    { id: 'imperative', title: 'Control from Code', description: 'Ref methods' },
    { id: 'keyboard', title: 'Keyboard', description: 'Shortcuts and accessibility' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'designer-props', title: 'FlowDesigner Props', description: 'Component API' },
    { id: 'node-type-props', title: 'Step Types', description: 'FlowNodeTypeDefinition' },
    { id: 'field-props', title: 'Fields', description: 'FlowFieldDefinition' },
    { id: 'node-props', title: 'Nodes', description: 'FlowNode' },
    { id: 'edge-props', title: 'Edges', description: 'FlowEdge' },
    { id: 'port-props', title: 'Ports', description: 'FlowPort' },
    { id: 'handle-methods', title: 'Ref Methods', description: 'FlowDesignerHandle' },
    { id: 'features', title: 'Features', description: 'Feature summary' },
];

const features: FeatureItem[] = [
    {
        title: 'Two layouts',
        description: 'A free canvas for any graph, and a pipeline layout that arranges steps for you with + buttons between them.',
        icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25zM10.5 7.125h3.375c.621 0 1.125.504 1.125 1.125v5.25',
    },
    {
        title: 'Drag, drop or click',
        description: 'Drag steps from the palette onto the canvas, a connection or a + button, or click + and pick from a searchable list.',
        icon: 'M12 4.5v15m7.5-7.5h-15',
    },
    {
        title: 'Branching ports',
        description: 'Fixed ports like Yes and No, or ports generated from step data such as one path per quick reply.',
        icon: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
    },
    {
        title: 'Settings panel',
        description: 'Text, number, select, multi-select, chips, switch, reorderable list and fully custom fields, with required checks, field rules and conditional visibility.',
        icon: 'M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75',
    },
    {
        title: 'Checks',
        description: 'Required fields, step limits, unreachable steps and your own rules, shown on the step and in the panel.',
        icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
        title: 'Undo and clipboard',
        description: 'Undo, redo, copy, paste, duplicate and multi-select with box selection.',
        icon: 'M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3',
    },
    {
        title: 'Navigation',
        description: 'Pan, pinch and zoom, fit to view, a clickable overview map and focus on any step.',
        icon: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6',
    },
    {
        title: 'Accessible',
        description: 'Every step and connection is focusable, with keyboard shortcuts, announcements and a keyboard way to connect steps.',
        icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z',
    },
];

const shortcuts: { keys: string; action: string }[] = [
    { keys: 'Tab', action: 'Move between steps and connections' },
    { keys: 'Enter', action: 'Open the settings for the focused step' },
    { keys: 'Arrow keys', action: 'Move selected steps in free layout, otherwise pan the canvas (Shift for bigger steps)' },
    { keys: 'Delete / Backspace', action: 'Delete the selection' },
    { keys: 'Ctrl/Cmd + Z, Ctrl/Cmd + Y', action: 'Undo and redo (Ctrl/Cmd + Shift + Z also redoes)' },
    { keys: 'Ctrl/Cmd + C, V, D', action: 'Copy, paste and duplicate' },
    { keys: 'Ctrl/Cmd + A', action: 'Select everything' },
    { keys: '+ / - / 0 / F', action: 'Zoom in, zoom out, reset zoom and fit to view' },
    { keys: 'Shift + drag', action: 'Select several steps with a box' },
    { keys: 'Escape', action: 'Clear the selection or cancel a connection' },
];

const importCode = `import { FlowDesigner, validateFlow, buildTypeMap, emptyFlowValue } from 'fluxo-ui';

import type {
  FlowDesignerProps,
  FlowDesignerHandle,
  FlowValue,
  FlowNode,
  FlowEdge,
  FlowPort,
  FlowNodeTypeDefinition,
  FlowFieldDefinition,
  FlowIssue,
  FlowChange,
  FlowSelection,
  FlowConnection,
} from 'fluxo-ui';`;

const headingStyle: React.CSSProperties = { color: 'var(--eui-text)' };
const subtleStyle: React.CSSProperties = { color: 'var(--eui-text-muted)' };
const shortcutListStyle: React.CSSProperties = { color: 'var(--eui-text)', borderColor: 'var(--eui-border)' };
const headingClass = 'text-2xl font-semibold mb-2';
const tableHeadingClass = 'text-2xl font-semibold mb-4';
const textClass = 'mb-4 text-sm';

const FlowDesignerPage: React.FC = () => {
    return (
        <PageLayout sectionNavItems={sectionNavItems}>
            <div id="overview">
                <div className="mb-2">
                    <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>Flow Designer</h1>
                    <p className="text-base md:text-xl" style={subtleStyle}>
                        Build workflows, approval chains and chatbot conversations visually. Define your own step types with ports, settings and
                        rules, then let people drag, drop, connect and arrange them on a free canvas or in an automatic pipeline.
                    </p>
                </div>
            </div>

            <section className="scroll-mt-8" id="basic-usage">
                <h2 className={headingClass} style={headingStyle}>Free Canvas</h2>
                <p className={textClass} style={subtleStyle}>
                    The default <code>{'layout="free"'}</code> keeps each step where you put it. Drag from a port to another step to connect, or release on
                    empty canvas to add a new step there.
                </p>
                <BasicUsage />
            </section>

            <section className="scroll-mt-8" id="pipeline">
                <h2 className={headingClass} style={headingStyle}>Pipeline Layout</h2>
                <p className={textClass} style={subtleStyle}>
                    With <code>{'layout="pipeline"'}</code> positions are calculated from the connections, so the flow always reads top to bottom and every
                    open branch ends in a + button.
                </p>
                <PipelineLayout />
            </section>

            <section className="scroll-mt-8" id="chatbot">
                <h2 className={headingClass} style={headingStyle}>Chatbot Builder</h2>
                <p className={textClass} style={subtleStyle}>
                    Return ports from a function to create one path per answer. List fields let people add, rename and reorder answers, and the paths
                    follow along.
                </p>
                <ChatbotFlow />
            </section>

            <section className="scroll-mt-8" id="horizontal">
                <h2 className={headingClass} style={headingStyle}>Left to Right</h2>
                <p className={textClass} style={subtleStyle}>
                    Use <code>{'direction="horizontal"'}</code> in either layout.
                </p>
                <HorizontalFlow />
            </section>

            <section className="scroll-mt-8" id="edge-styles">
                <h2 className={headingClass} style={headingStyle}>Lines &amp; Canvas</h2>
                <p className={textClass} style={subtleStyle}>
                    Choose <code>bezier</code>, <code>smoothstep</code>, <code>step</code> or <code>straight</code> lines and a <code>background</code>
                    pattern.
                </p>
                <EdgeStyles />
            </section>

            <section className="scroll-mt-8" id="custom-nodes">
                <h2 className={headingClass} style={headingStyle}>Custom Steps</h2>
                <p className={textClass} style={subtleStyle}>
                    Use <code>renderNodeContent</code>, a step type&apos;s <code>render</code> or <code>summary</code>, and CSS variables such as{' '}
                    <code>--eui-flow-edge</code> and <code>--eui-flow-radius</code>.
                </p>
                <CustomNodes />
            </section>

            <section className="scroll-mt-8" id="replay">
                <h2 className={headingClass} style={headingStyle}>Highlighted Path</h2>
                <p className={textClass} style={subtleStyle}>
                    Pass step ids to <code>highlightPath</code> to show the route a conversation or run took.
                </p>
                <ConversationReplay />
            </section>

            <section className="scroll-mt-8" id="rules">
                <h2 className={headingClass} style={headingStyle}>Rules &amp; Checks</h2>
                <p className={textClass} style={subtleStyle}>
                    Combine <code>allowCycles</code>, <code>isValidConnection</code>, step type <code>validate</code> functions and a flow-wide{' '}
                    <code>validate</code>.
                </p>
                <ConnectionRules />
            </section>

            <section className="scroll-mt-8" id="imperative">
                <h2 className={headingClass} style={headingStyle}>Control from Code</h2>
                <p className={textClass} style={subtleStyle}>Every action people can take is also available on the ref.</p>
                <ImperativeApi />
            </section>

            <section className="scroll-mt-8" id="keyboard">
                <h2 className={tableHeadingClass} style={headingStyle}>Keyboard</h2>
                <p className={textClass} style={subtleStyle}>
                    To connect steps without a pointer, select a step and choose the next step for each path in the settings panel.
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-[minmax(0,16rem)_1fr] gap-x-6 gap-y-2 text-sm rounded-lg border p-4" style={shortcutListStyle}>
                    {shortcuts.map((shortcut) => (
                        <React.Fragment key={shortcut.keys}>
                            <dt className="font-mono text-xs pt-0.5 font-semibold">{shortcut.keys}</dt>
                            <dd className="m-0" style={subtleStyle}>{shortcut.action}</dd>
                        </React.Fragment>
                    ))}
                </dl>
            </section>

            <section className="scroll-mt-8" id="import">
                <h2 className={tableHeadingClass} style={headingStyle}>Import</h2>
                <CodeBlock code={importCode} />
            </section>

            <section className="scroll-mt-8" id="designer-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowDesigner Props</h2>
                <PropsTable props={designerProps} />
            </section>

            <section className="scroll-mt-8" id="node-type-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowNodeTypeDefinition</h2>
                <PropsTable props={nodeTypeProps} />
            </section>

            <section className="scroll-mt-8" id="field-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowFieldDefinition</h2>
                <PropsTable props={fieldProps} />
            </section>

            <section className="scroll-mt-8" id="node-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowNode</h2>
                <PropsTable props={nodeProps} />
            </section>

            <section className="scroll-mt-8" id="edge-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowEdge</h2>
                <PropsTable props={edgeProps} />
            </section>

            <section className="scroll-mt-8" id="port-props">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowPort</h2>
                <PropsTable props={portProps} />
            </section>

            <section className="scroll-mt-8" id="handle-methods">
                <h2 className={tableHeadingClass} style={headingStyle}>FlowDesignerHandle</h2>
                <PropsTable props={handleMethods} />
            </section>

            <section className="scroll-mt-8" id="features">
                <h2 className="text-2xl font-semibold mb-6" style={headingStyle}>Features</h2>
                <FeatureGrid features={features} />
            </section>
        </PageLayout>
    );
};

export default FlowDesignerPage;
