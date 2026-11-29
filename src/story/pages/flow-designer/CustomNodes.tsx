import cn from 'classnames';
import React, { CSSProperties } from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import type { FlowNodeRenderContext } from '../../../components/flow-designer';
import { ProgressBar } from '../../../components/ProgressBar';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { priorityColors, ticketNodeTypes, ticketValue } from './flow-designer-story-data';

const themeStyle = {
    '--eui-flow-edge': '#a78bfa',
    '--eui-flow-edge-active': '#7c3aed',
    '--eui-flow-radius': '14px',
} as CSSProperties;

const loadVariant = (load: number) => (load >= 80 ? 'danger' : load >= 60 ? 'warning' : 'success');

const renderQueue = ({ node }: FlowNodeRenderContext) => {
    if (node.type !== 'queue') return null;
    const priority = typeof node.data?.priority === 'string' ? node.data.priority : 'normal';
    const load = typeof node.data?.load === 'number' ? node.data.load : 0;
    return (
        <div className="flex flex-col gap-2 px-3 pb-3 text-xs">
            <div className="flex items-center justify-between gap-2">
                <span className="font-medium" style={{ color: priorityColors[priority] }}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)} priority
                </span>
                <span className="tabular-nums">First reply in {String(node.data?.sla ?? 4)}h</span>
            </div>
            <ProgressBar value={load} size="xs" variant={loadVariant(load)} ariaLabel={`${node.label ?? 'Queue'} load ${load}%`} />
            <span className={cn('tabular-nums', { 'text-red-500': load >= 80 })}>{load}% of capacity</span>
        </div>
    );
};

const code = `const renderQueue = ({ node }: FlowNodeRenderContext) =>
  node.type === 'queue' ? (
    <div className="queue-body">
      <span>{node.data.priority} priority</span>
      <ProgressBar value={node.data.load} size="xs" variant={node.data.load >= 80 ? 'danger' : 'success'} />
    </div>
  ) : null;

<FlowDesigner
  layout="pipeline"
  nodeTypes={nodeTypes}
  defaultValue={ticketFlow}
  renderNodeContent={renderQueue}
  renderEdgeLabel={(edge) => <strong>{edge.label}</strong>}
  style={{
    '--eui-flow-edge': '#a78bfa',
    '--eui-flow-edge-active': '#7c3aed',
    '--eui-flow-radius': '14px',
  }}
/>`;

const CustomNodes: React.FC = () => (
    <>
        <ComponentDemo
            title="Custom step content and theme"
            description="Render any content inside a step and restyle lines, radius and accents with CSS variables. Edit a queue's load in the panel to see the body update."
            centered={false}
        >
            <FlowDesigner
                layout="pipeline"
                nodeTypes={ticketNodeTypes}
                defaultValue={ticketValue}
                renderNodeContent={renderQueue}
                style={themeStyle}
                background="cross"
                height={600}
                ariaLabel="Ticket routing"
            />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default CustomNodes;
