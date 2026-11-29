import cn from 'classnames';
import React, { useMemo, useState } from 'react';
import { Button } from '../../../components/Button';
import { FlowDesigner } from '../../../components/flow-designer';
import type { FlowIssue, FlowValue } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chatbotNodeTypes, chatbotValue } from './flow-designer-story-data';

const code = `const optionPorts = (node: FlowNode): FlowPort[] => [
  ...(node.data?.options ?? []).map((option) => ({ id: option.id, label: option.label })),
  { id: 'fallback', label: 'Anything else' },
];

const nodeTypes: FlowNodeTypeDefinition[] = [
  { type: 'start', label: 'Start', inputs: false, maxInstances: 1, minInstances: 1, deletable: false },
  { type: 'message', label: 'Send message', fields: [{ name: 'text', label: 'Message', type: 'textarea', required: true }] },
  {
    type: 'options',
    label: 'Show options',
    outputs: optionPorts,
    fields: [
      { name: 'prompt', label: 'Question', type: 'textarea', required: true },
      {
        name: 'options',
        label: 'Options',
        type: 'list',
        itemLabel: 'Option',
        addLabel: 'Add option',
        maxItems: 6,
        itemFields: [{ name: 'label', label: 'Button text', type: 'text', required: true }],
      },
    ],
  },
  {
    type: 'http',
    label: 'Call an API',
    outputs: [{ id: 'success', label: 'Success' }, { id: 'failure', label: 'Failed' }],
    validate: (node) => (/^https?:\\/\\//.test(node.data?.url ?? '') ? [] : ['URL must start with http:// or https://']),
  },
  { type: 'handoff', label: 'Hand over to an agent', outputs: [{ id: 'assigned' }, { id: 'unavailable' }] },
  { type: 'stop', label: 'End conversation', outputs: [] },
];

const [flow, setFlow] = useState<FlowValue>(savedFlow);

<FlowDesigner
  layout="pipeline"
  nodeTypes={nodeTypes}
  value={flow}
  onChange={setFlow}
  validation="live"
  onValidate={setIssues}
  paletteTitle="Bot steps"
  toolbarEnd={<Button label="Save" size="sm" variant="primary" disabled={issues.length > 0} onClick={save} />}
/>`;

const wrapperStyle: React.CSSProperties = { width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' };
const subtleStyle: React.CSSProperties = { color: 'var(--eui-text-muted)' };

const ChatbotFlow: React.FC = () => {
    const [flow, setFlow] = useState<FlowValue>(chatbotValue);
    const [issues, setIssues] = useState<FlowIssue[]>([]);
    const [savedAt, setSavedAt] = useState<string | null>(null);

    const stats = useMemo(() => {
        const questions = flow.nodes.filter((node) => node.type === 'question' || node.type === 'options').length;
        return `${flow.nodes.length} steps · ${questions} questions`;
    }, [flow]);

    return (
        <>
            <ComponentDemo
                title="Chatbot builder"
                description="Options create one path per answer, API calls branch on success or failure, and live checks block saving until the flow is complete."
                centered={false}
            >
                <div style={wrapperStyle}>
                    <FlowDesigner
                        layout="pipeline"
                        nodeTypes={chatbotNodeTypes}
                        value={flow}
                        onChange={(next) => {
                            setFlow(next);
                            setSavedAt(null);
                        }}
                        validation="live"
                        onValidate={setIssues}
                        paletteTitle="Bot steps"
                        height={700}
                        ariaLabel="Support bot conversation"
                        toolbarEnd={
                            <Button
                                label="Save"
                                size="sm"
                                variant="primary"
                                disabled={issues.length > 0}
                                title={issues.length > 0 ? 'Fix the issues before saving' : 'Save the flow'}
                                onClick={() => setSavedAt(new Date().toLocaleTimeString())}
                            />
                        }
                    />
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={subtleStyle} aria-live="polite">
                        <span>{stats}</span>
                        <span className={cn({ 'text-red-500': issues.length > 0, 'text-green-600': issues.length === 0 })}>
                            {issues.length > 0 ? `${issues.length} ${issues.length === 1 ? 'issue' : 'issues'} to fix` : 'Ready to publish'}
                        </span>
                        {savedAt && <span>Saved at {savedAt}</span>}
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ChatbotFlow;
