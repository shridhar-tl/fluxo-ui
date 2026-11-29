import React from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { approvalNodeTypes, approvalValue } from './flow-designer-story-data';

const code = `<FlowDesigner
  layout="pipeline"
  nodeTypes={approvalNodeTypes}
  defaultValue={approvalFlow}
  height={640}
/>`;

const PipelineLayout: React.FC = () => (
    <>
        <ComponentDemo
            title="Pipeline layout"
            description="Steps arrange themselves as a connected path. Use + between steps to insert, + under an open branch to continue it, or drag a step header onto any + to move it."
            centered={false}
        >
            <FlowDesigner layout="pipeline" nodeTypes={approvalNodeTypes} defaultValue={approvalValue} height={640} ariaLabel="Expense approval" />
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} language="tsx" />
        </div>
    </>
);

export default PipelineLayout;
