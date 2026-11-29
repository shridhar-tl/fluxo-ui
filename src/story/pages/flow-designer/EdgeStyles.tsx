import React, { useState } from 'react';
import { FlowDesigner } from '../../../components/flow-designer';
import type { FlowBackground, FlowEdgeType } from '../../../components/flow-designer';
import { SelectButton } from '../../../components/SelectButton';
import type { ListItem } from '../../../types';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { edgeStyleValue, workflowNodeTypes } from './flow-designer-story-data';

const edgeTypeItems: ListItem[] = [
    { label: 'Curved', value: 'bezier' },
    { label: 'Rounded', value: 'smoothstep' },
    { label: 'Square', value: 'step' },
    { label: 'Straight', value: 'straight' },
];

const backgroundItems: ListItem[] = [
    { label: 'Dots', value: 'dots' },
    { label: 'Grid', value: 'lines' },
    { label: 'Cross', value: 'cross' },
    { label: 'None', value: 'none' },
];

const wrapperStyle: React.CSSProperties = { width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' };

const code = `<FlowDesigner
  nodeTypes={nodeTypes}
  defaultValue={{
    nodes,
    edges: [
      { id: 'e1', source: 'trigger', target: 'check', label: 'always' },
      { id: 'e2', source: 'check', sourcePort: 'yes', target: 'email', animated: true },
      { id: 'e3', source: 'check', sourcePort: 'no', target: 'retry', dashed: true, color: '#d97706' },
    ],
  }}
  direction="horizontal"
  edgeType="smoothstep"
  background="lines"
  snapToGrid
/>`;

const EdgeStyles: React.FC = () => {
    const [edgeType, setEdgeType] = useState<FlowEdgeType>('smoothstep');
    const [background, setBackground] = useState<FlowBackground>('dots');

    return (
        <>
            <ComponentDemo
                title="Lines and canvas"
                description="Pick a line style for the whole flow, or set type, label, colour, dashed and animated on single connections. Select a connection to change it in the panel."
                centered={false}
            >
                <div style={wrapperStyle}>
                    <FlowDesigner
                        nodeTypes={workflowNodeTypes}
                        defaultValue={edgeStyleValue}
                        direction="horizontal"
                        edgeType={edgeType}
                        background={background}
                        snapToGrid
                        showPalette={false}
                        height={480}
                        ariaLabel="Payment retry workflow"
                    />
                    <div className="flex flex-wrap gap-3">
                        <SelectButton items={edgeTypeItems} value={edgeType} onChange={(event) => setEdgeType(event.value as FlowEdgeType)} ariaLabel="Line style" size="sm" />
                        <SelectButton
                            items={backgroundItems}
                            value={background}
                            onChange={(event) => setBackground(event.value as FlowBackground)}
                            ariaLabel="Canvas background"
                            size="sm"
                        />
                    </div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default EdgeStyles;
