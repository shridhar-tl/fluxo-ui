import { memo } from 'react';
import { FlowId, FlowPort, FlowPortSide } from './flow-types';
import FlowPortHandle from './FlowPortHandle';

export type FlowPortLayout = 'single' | 'rows' | 'chips';

interface FlowNodePortsProps {
    nodeId: FlowId;
    ports: FlowPort[];
    layout: FlowPortLayout;
    side: FlowPortSide;
    connectedKey: string;
    interactive: boolean;
}

function FlowNodePorts({ nodeId, ports, layout, side, connectedKey, interactive }: FlowNodePortsProps) {
    if (!ports.length) return null;
    const connected = new Set(connectedKey ? connectedKey.split('|') : []);

    if (layout === 'single') {
        return (
            <FlowPortHandle nodeId={nodeId} port={ports[0]} side={side} connected={connected.has(ports[0].id)} interactive={interactive} />
        );
    }

    if (layout === 'chips') {
        return (
            <div className="eui-flow-port-chips">
                {ports.map((port) => (
                    <div key={port.id} className="eui-flow-port-chip" title={port.label ?? port.id}>
                        <span className="eui-flow-port-label">{port.label ?? port.id}</span>
                        <FlowPortHandle nodeId={nodeId} port={port} side={side} connected={connected.has(port.id)} interactive={interactive} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="eui-flow-port-rows">
            {ports.map((port) => (
                <div key={port.id} className="eui-flow-port-row">
                    {port.color && <span className="eui-flow-port-swatch" style={{ background: port.color }} aria-hidden="true" />}
                    <span className="eui-flow-port-label">{port.label ?? port.id}</span>
                    <FlowPortHandle nodeId={nodeId} port={port} side={side} connected={connected.has(port.id)} interactive={interactive} />
                </div>
            ))}
        </div>
    );
}

export default memo(FlowNodePorts);
