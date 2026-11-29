import React from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { journeyValue, workflowNodeTypes } from './flow-designer-story-data';

const code = `<FlowDesigner
  layout="pipeline"
  direction="horizontal"
  nodeTypes={nodeTypes}
  defaultValue={journey}
  nodeWidth={220}
  rankSpacing={64}
  showMinimap={false}
/>`;

const HorizontalFlow: React.FC = () => (
    <>
        <ComponentDemo
            title="Left to right"
            description="Set direction to horizontal for wide screens and timeline-like journeys. Branch labels sit beside each port."
            centered={false}
        >
            <FlowDesigner
                layout="pipeline"
                direction="horizontal"
                nodeTypes={workflowNodeTypes}
                defaultValue={journeyValue}
                nodeWidth={220}
                rankSpacing={64}
                showMinimap={false}
                height={520}
                ariaLabel="Welcome journey"
            />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default HorizontalFlow;
