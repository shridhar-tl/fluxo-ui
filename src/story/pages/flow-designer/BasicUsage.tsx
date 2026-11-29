import React from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { workflowNodeTypes, workflowValue } from './flow-designer-story-data';

const code = `import { FlowDesigner } from 'fluxo-ui';
import type { FlowNodeTypeDefinition, FlowValue } from 'fluxo-ui';

const nodeTypes: FlowNodeTypeDefinition[] = [
  { type: 'trigger', label: 'Trigger', icon: <PlayIcon />, color: '#16a34a', inputs: false, maxInstances: 1 },
  {
    type: 'condition',
    label: 'Condition',
    outputs: [
      { id: 'yes', label: 'Yes', color: '#16a34a' },
      { id: 'no', label: 'No', color: '#dc2626' },
    ],
    fields: [{ name: 'expression', label: 'Check', type: 'text', required: true }],
    summary: (node) => node.data?.expression,
  },
  { type: 'email', label: 'Send email', fields: [{ name: 'subject', label: 'Subject', type: 'text' }] },
  { type: 'end', label: 'End', outputs: [] },
];

const initialFlow: FlowValue = {
  nodes: [
    { id: 'trigger', type: 'trigger', position: { x: 300, y: 0 } },
    { id: 'check', type: 'condition', position: { x: 300, y: 170 } },
  ],
  edges: [{ id: 'e1', source: 'trigger', target: 'check' }],
};

<FlowDesigner nodeTypes={nodeTypes} defaultValue={initialFlow} height={620} />`;

const BasicUsage: React.FC = () => (
    <>
        <ComponentDemo
            title="Free canvas"
            description="Drag steps from the palette, move them anywhere, and drag from a port to connect. Double-click a step to edit it."
            centered={false}
        >
            <FlowDesigner nodeTypes={workflowNodeTypes} defaultValue={workflowValue} height={620} ariaLabel="Onboarding workflow" />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default BasicUsage;
