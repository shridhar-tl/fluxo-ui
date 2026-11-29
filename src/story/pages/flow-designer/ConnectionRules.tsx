import React, { useState } from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import type { FlowConnection, FlowIssue, FlowValue } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { workflowNodeTypes, workflowValue } from './flow-designer-story-data';

const maxEmails = 2;

const isValidConnection = (connection: FlowConnection, value: FlowValue) => {
    const target = value.nodes.find((node) => node.id === connection.target);
    return target?.type !== 'trigger';
};

const validateFlow = (value: FlowValue): FlowIssue[] => {
    const emails = value.nodes.filter((node) => node.type === 'email');
    return emails.length > maxEmails ? [{ message: `Keep this workflow to ${maxEmails} emails or fewer` }] : [];
};

const code = `<FlowDesigner
  nodeTypes={nodeTypes}
  defaultValue={flow}
  allowCycles={false}
  isValidConnection={(connection, value) => value.nodes.find((n) => n.id === connection.target)?.type !== 'trigger'}
  validate={(value) =>
    value.nodes.filter((n) => n.type === 'email').length > 2 ? [{ message: 'Keep this workflow to 2 emails or fewer' }] : []
  }
  validation="manual"
  onValidate={setIssues}
/>`;

const wrapperStyle: React.CSSProperties = { width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' };
const subtleStyle: React.CSSProperties = { color: 'var(--eui-text-muted)' };

const ConnectionRules: React.FC = () => {
    const [issues, setIssues] = useState<FlowIssue[] | null>(null);

    return (
        <>
            <ComponentDemo
                title="Connection rules and checks"
                description="Loops are blocked, nothing can connect into the trigger, and a flow-wide rule limits emails. Choose Check flow in the side panel to run every check."
                centered={false}
            >
                <div style={wrapperStyle}>
                    <FlowDesigner
                        nodeTypes={workflowNodeTypes}
                        defaultValue={workflowValue}
                        allowCycles={false}
                        isValidConnection={isValidConnection}
                        validate={validateFlow}
                        validation="manual"
                        onValidate={setIssues}
                        height={620}
                        ariaLabel="Workflow with rules"
                    />
                    <p className="text-sm m-0" style={subtleStyle} aria-live="polite">
                        {issues === null
                            ? 'Not checked yet.'
                            : issues.length === 0
                              ? 'Last check passed.'
                              : `Last check found ${issues.length} ${issues.length === 1 ? 'issue' : 'issues'}.`}
                    </p>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ConnectionRules;
