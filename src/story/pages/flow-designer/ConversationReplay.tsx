import React, { useState } from 'react';
import { Button } from '../../../components/Button';
import { FlowDesigner } from '../../../components/flow-designer';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { chatbotNodeTypes, chatbotReplayPath, chatbotValue } from './flow-designer-story-data';

const code = `const path = ['start', 'greeting', 'menu', 'order', 'lookup', 'status', 'bye'];

<FlowDesigner
  layout="pipeline"
  nodeTypes={nodeTypes}
  value={savedFlow}
  readOnly
  highlightPath={path.slice(0, step + 1)}
  showPalette={false}
/>`;

const ConversationReplay: React.FC = () => {
    const [step, setStep] = useState(chatbotReplayPath.length - 1);
    const last = chatbotReplayPath.length - 1;

    return (
        <>
            <ComponentDemo
                title="Read-only with a highlighted path"
                description="Show the route a real conversation took. Read-only flows still support selecting, panning, zooming and the minimap."
                centered={false}
            >
                <FlowDesigner
                    layout="pipeline"
                    nodeTypes={chatbotNodeTypes}
                    value={chatbotValue}
                    readOnly
                    highlightPath={chatbotReplayPath.slice(0, step + 1)}
                    showPalette={false}
                    height={640}
                    ariaLabel="Conversation replay"
                    toolbarEnd={
                        <>
                            <Button label="Back" size="sm" variant="secondary" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))} />
                            <Button label="Next" size="sm" variant="secondary" disabled={step === last} onClick={() => setStep((value) => Math.min(last, value + 1))} />
                        </>
                    }
                />
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ConversationReplay;
