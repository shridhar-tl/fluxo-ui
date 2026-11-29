import type { SliceNode } from './donut-chart-data';
import type { RingRadii } from './donut-chart-layout';

const normalize = (degrees: number): number => ((degrees % 360) + 360) % 360;

const containsAngle = (node: SliceNode, angle: number): boolean => {
    const sweep = node.a1 - node.a0;
    if (sweep <= 0) return false;
    if (sweep >= 360) return true;
    return normalize(angle - node.a0) <= sweep;
};

export const hitTest = (x: number, y: number, cx: number, cy: number, radii: RingRadii[], rings: SliceNode[][], reach: number): SliceNode | null => {
    const dx = x - cx;
    const dy = y - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const outermost = radii[radii.length - 1];
    if (!outermost || distance > outermost.outer + reach) return null;
    const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    let ringIndex = 0;
    if (radii.length > 1) {
        const boundary = (radii[0].outer + radii[1].inner) / 2;
        ringIndex = distance >= boundary ? 1 : 0;
    }
    if (ringIndex === 0 && distance < radii[0].inner - 2) return null;
    return rings[ringIndex]?.find((node) => containsAngle(node, angle)) ?? null;
};
