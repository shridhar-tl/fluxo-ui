import { memo, useRef, useState } from 'react';
import { FlowPoint } from './flow-types';
import { FlowRect, getBounds } from './flow-geometry';

export interface FlowMinimapNode extends FlowRect {
    id: string;
    color?: string;
    selected: boolean;
}

interface FlowMinimapProps {
    nodes: FlowMinimapNode[];
    visible: FlowRect;
    onNavigate: (center: FlowPoint) => void;
}

const mapWidth = 184;
const mapHeight = 124;
const padding = 40;

function FlowMinimap({ nodes, visible, onNavigate }: FlowMinimapProps) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const [frozenBounds, setFrozenBounds] = useState<FlowRect | null>(null);
    const bounds = frozenBounds ?? getBounds([...nodes, visible]) ?? visible;
    const scale = Math.min(mapWidth / (bounds.width + padding * 2), mapHeight / (bounds.height + padding * 2));
    const offsetX = (mapWidth - (bounds.width + padding * 2) * scale) / 2;
    const offsetY = (mapHeight - (bounds.height + padding * 2) * scale) / 2;
    const project = (x: number, y: number) => ({ x: offsetX + (x - bounds.x + padding) * scale, y: offsetY + (y - bounds.y + padding) * scale });

    const navigateTo = (clientX: number, clientY: number) => {
        const svg = svgRef.current;
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        const localX = clientX - rect.left;
        const localY = clientY - rect.top;
        onNavigate({ x: (localX - offsetX) / scale + bounds.x - padding, y: (localY - offsetY) / scale + bounds.y - padding });
    };

    const view = project(visible.x, visible.y);

    return (
        <div className="eui-flow-minimap" data-flow-nodrag="true">
            <svg
                ref={svgRef}
                width={mapWidth}
                height={mapHeight}
                role="img"
                aria-label="Minimap. Click to move the view."
                onPointerDown={(event) => {
                    event.stopPropagation();
                    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
                    setFrozenBounds(bounds);
                    navigateTo(event.clientX, event.clientY);
                }}
                onPointerMove={(event) => {
                    if (event.buttons === 1) navigateTo(event.clientX, event.clientY);
                }}
                onPointerUp={() => setFrozenBounds(null)}
                onPointerCancel={() => setFrozenBounds(null)}
            >
                {nodes.map((node) => {
                    const point = project(node.x, node.y);
                    return (
                        <rect
                            key={node.id}
                            x={point.x}
                            y={point.y}
                            width={Math.max(2, node.width * scale)}
                            height={Math.max(2, node.height * scale)}
                            rx={2}
                            className={node.selected ? 'eui-flow-minimap-node eui-flow-minimap-node-selected' : 'eui-flow-minimap-node'}
                            style={node.color && !node.selected ? { fill: node.color } : undefined}
                        />
                    );
                })}
                <rect
                    x={view.x}
                    y={view.y}
                    width={visible.width * scale}
                    height={visible.height * scale}
                    rx={3}
                    className="eui-flow-minimap-view"
                />
            </svg>
        </div>
    );
}

export default memo(FlowMinimap);
