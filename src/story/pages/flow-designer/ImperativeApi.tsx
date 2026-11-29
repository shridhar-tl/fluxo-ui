import React, { useRef, useState } from 'react';
import { Button } from '../../../components/Button';
import { FlowDesigner } from '../../../components/flow-designer';
import type { FlowDesignerHandle, FlowSelection } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { workflowNodeTypes, workflowValue } from './flow-designer-story-data';

const wrapperStyle: React.CSSProperties = { width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' };

const code = `const designer = useRef<FlowDesignerHandle>(null);

designer.current?.addNode('email', { connectFrom: { nodeId: selectedId } });
designer.current?.tidyUp();
designer.current?.focusNode('w-check');
designer.current?.validate();
const json = designer.current?.toJSON();

<FlowDesigner ref={designer} nodeTypes={nodeTypes} defaultValue={flow} onSelectionChange={setSelection} />`;

const ImperativeApi: React.FC = () => {
    const designer = useRef<FlowDesignerHandle>(null);
    const [selection, setSelection] = useState<FlowSelection>({ nodeIds: [], edgeIds: [] });
    const [json, setJson] = useState('');
    const selectedId = selection.nodeIds.length === 1 ? selection.nodeIds[0] : null;

    return (
        <>
            <ComponentDemo
                title="Control from code"
                description="Use a ref to add steps, arrange, focus, check and export the flow. Select one step to add an email after it."
                centered={false}
            >
                <div style={wrapperStyle}>
                    <FlowDesigner
                        ref={designer}
                        nodeTypes={workflowNodeTypes}
                        defaultValue={workflowValue}
                        onSelectionChange={setSelection}
                        height={560}
                        ariaLabel="Workflow controlled from code"
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button
                            label={selectedId ? 'Add email after selected' : 'Add email'}
                            size="sm"
                            variant="primary"
                            onClick={() => {
                                designer.current?.addNode('email', selectedId ? { connectFrom: { nodeId: selectedId } } : undefined);
                            }}
                        />
                        <Button label="Tidy up" size="sm" variant="secondary" onClick={() => designer.current?.tidyUp()} />
                        <Button label="Go to condition" size="sm" variant="secondary" onClick={() => designer.current?.focusNode('w-check')} />
                        <Button
                            label="Check flow"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                                designer.current?.validate();
                            }}
                        />
                        <Button label="Export JSON" size="sm" variant="secondary" onClick={() => setJson(designer.current?.toJSON() ?? '')} />
                        <Button label="Clear" size="sm" variant="danger" onClick={() => designer.current?.setValue({ nodes: [], edges: [] })} />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={json || code} language={json ? 'json' : 'tsx'} />
            </div>
        </>
    );
};

export default ImperativeApi;
