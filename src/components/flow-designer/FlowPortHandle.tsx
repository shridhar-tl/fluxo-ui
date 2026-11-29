import classNames from 'classnames';
import React from 'react';
import { PlusIcon } from '../../assets/icons';
import { FlowId, FlowPort, FlowPortSide } from './flow-types';
import { useFlowDesigner } from './FlowDesignerContext';

interface FlowPortHandleProps {
    nodeId: FlowId;
    port: FlowPort;
    side: FlowPortSide;
    connected: boolean;
    interactive: boolean;
}

function FlowPortHandle({ nodeId, port, side, connected, interactive }: FlowPortHandleProps) {
    const { api } = useFlowDesigner();
    return (
        <span
            className={classNames('eui-flow-port-handle', `eui-flow-port-${side}`, {
                'eui-flow-port-connected': connected,
                'eui-flow-port-interactive': interactive,
            })}
            data-flow-port={port.id}
            data-side={side}
            style={port.color ? ({ '--eui-flow-port-color': port.color } as React.CSSProperties) : undefined}
            onPointerDown={interactive ? (event) => api.portPointerDown(event, nodeId, port.id) : undefined}
            aria-hidden="true"
        >
            {interactive && <PlusIcon className="eui-flow-port-plus" />}
        </span>
    );
}

export default FlowPortHandle;
