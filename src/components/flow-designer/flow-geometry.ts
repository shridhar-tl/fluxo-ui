import { FlowEdgeType, FlowNodeGeometry, FlowPoint, FlowPortSide, FlowViewport } from './flow-types';

const sideVectors: Record<FlowPortSide, FlowPoint> = {
    top: { x: 0, y: -1 },
    right: { x: 1, y: 0 },
    bottom: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
};

const stubLength = 18;

export interface FlowRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

function isVerticalSide(side: FlowPortSide): boolean {
    return side === 'top' || side === 'bottom';
}

function offsetPoint(point: FlowPoint, side: FlowPortSide, distance: number): FlowPoint {
    const vector = sideVectors[side];
    return { x: point.x + vector.x * distance, y: point.y + vector.y * distance };
}

function dedupe(points: FlowPoint[]): FlowPoint[] {
    const result: FlowPoint[] = [];
    points.forEach((point) => {
        const last = result[result.length - 1];
        if (last && Math.abs(last.x - point.x) < 0.5 && Math.abs(last.y - point.y) < 0.5) return;
        if (result.length >= 2) {
            const prev = result[result.length - 2];
            const collinearX = Math.abs(prev.x - last.x) < 0.5 && Math.abs(last.x - point.x) < 0.5;
            const collinearY = Math.abs(prev.y - last.y) < 0.5 && Math.abs(last.y - point.y) < 0.5;
            if (collinearX || collinearY) {
                result[result.length - 1] = point;
                return;
            }
        }
        result.push(point);
    });
    return result;
}

function orthogonalPoints(start: FlowPoint, startSide: FlowPortSide, end: FlowPoint, endSide: FlowPortSide): FlowPoint[] {
    const s1 = offsetPoint(start, startSide, stubLength);
    const e1 = offsetPoint(end, endSide, stubLength);
    const startVertical = isVerticalSide(startSide);
    const endVertical = isVerticalSide(endSide);

    if (startSide === 'bottom' && endSide === 'top' && e1.y >= s1.y) {
        const midY = (s1.y + e1.y) / 2;
        return [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
    }
    if (startSide === 'right' && endSide === 'left' && e1.x >= s1.x) {
        const midX = (s1.x + e1.x) / 2;
        return [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
    }
    if (startSide === 'right' && endSide === 'top' && end.x >= s1.x && e1.y >= start.y) {
        return [start, { x: end.x, y: start.y }, end];
    }
    if (startSide === 'bottom' && endSide === 'left' && end.y >= s1.y && e1.x >= start.x) {
        return [start, { x: start.x, y: end.y }, end];
    }
    if (startVertical && endVertical) {
        const detourX = Math.max(start.x, end.x) + 60;
        return [start, s1, { x: start.x === end.x ? detourX : (s1.x + e1.x) / 2, y: s1.y }, { x: start.x === end.x ? detourX : (s1.x + e1.x) / 2, y: e1.y }, e1, end];
    }
    if (!startVertical && !endVertical) {
        const detourY = Math.max(start.y, end.y) + 60;
        return [start, s1, { x: s1.x, y: start.y === end.y ? detourY : (s1.y + e1.y) / 2 }, { x: e1.x, y: start.y === end.y ? detourY : (s1.y + e1.y) / 2 }, e1, end];
    }
    const corner = startVertical ? { x: e1.x, y: s1.y } : { x: s1.x, y: e1.y };
    return [start, s1, corner, e1, end];
}

function roundedPath(points: FlowPoint[], radius: number): string {
    if (points.length < 2) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length - 1; i += 1) {
        const prev = points[i - 1];
        const current = points[i];
        const next = points[i + 1];
        const inLength = Math.hypot(current.x - prev.x, current.y - prev.y);
        const outLength = Math.hypot(next.x - current.x, next.y - current.y);
        const r = Math.min(radius, inLength / 2, outLength / 2);
        if (r <= 0.5) {
            d += ` L ${current.x} ${current.y}`;
            continue;
        }
        const before = {
            x: current.x - ((current.x - prev.x) / inLength) * r,
            y: current.y - ((current.y - prev.y) / inLength) * r,
        };
        const after = {
            x: current.x + ((next.x - current.x) / outLength) * r,
            y: current.y + ((next.y - current.y) / outLength) * r,
        };
        d += ` L ${before.x} ${before.y} Q ${current.x} ${current.y} ${after.x} ${after.y}`;
    }
    const last = points[points.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
}

function polylineMidpoint(points: FlowPoint[]): FlowPoint {
    let total = 0;
    for (let i = 1; i < points.length; i += 1) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    let remaining = total / 2;
    for (let i = 1; i < points.length; i += 1) {
        const segment = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        if (remaining <= segment && segment > 0) {
            const t = remaining / segment;
            return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * t, y: points[i - 1].y + (points[i].y - points[i - 1].y) * t };
        }
        remaining -= segment;
    }
    return points[points.length - 1];
}

export function buildEdgePath(
    start: FlowPoint,
    startSide: FlowPortSide,
    end: FlowPoint,
    endSide: FlowPortSide,
    type: FlowEdgeType,
): { path: string; mid: FlowPoint } {
    if (type === 'straight') {
        return { path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`, mid: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } };
    }
    if (type === 'bezier') {
        const distance = Math.hypot(end.x - start.x, end.y - start.y);
        const strength = Math.min(160, Math.max(40, distance * 0.45));
        const c1 = offsetPoint(start, startSide, strength);
        const c2 = offsetPoint(end, endSide, strength);
        const mid = {
            x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
            y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
        };
        return { path: `M ${start.x} ${start.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`, mid };
    }
    const points = dedupe(orthogonalPoints(start, startSide, end, endSide));
    return { path: roundedPath(points, type === 'smoothstep' ? 10 : 0), mid: polylineMidpoint(points) };
}

export function getInputAnchor(position: FlowPoint, geometry: FlowNodeGeometry | undefined): { point: FlowPoint; side: FlowPortSide } | null {
    if (!geometry?.input) return null;
    return { point: { x: position.x + geometry.input.x, y: position.y + geometry.input.y }, side: geometry.input.side };
}

export function getOutputAnchor(
    position: FlowPoint,
    geometry: FlowNodeGeometry | undefined,
    portId: string,
): { point: FlowPoint; side: FlowPortSide } | null {
    const port = geometry?.outputs[portId];
    if (!port) return null;
    return { point: { x: position.x + port.x, y: position.y + port.y }, side: port.side };
}

export function getBounds(rects: FlowRect[]): FlowRect | null {
    if (!rects.length) return null;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    rects.forEach((rect) => {
        minX = Math.min(minX, rect.x);
        minY = Math.min(minY, rect.y);
        maxX = Math.max(maxX, rect.x + rect.width);
        maxY = Math.max(maxY, rect.y + rect.height);
    });
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function rectsIntersect(a: FlowRect, b: FlowRect): boolean {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function fitViewport(bounds: FlowRect | null, width: number, height: number, minZoom: number, maxZoom: number, padding = 48): FlowViewport {
    if (!bounds || width <= 0 || height <= 0) return { x: padding, y: padding, zoom: 1 };
    const zoom = Math.min(
        maxZoom,
        Math.max(minZoom, Math.min((width - padding * 2) / Math.max(bounds.width, 1), (height - padding * 2) / Math.max(bounds.height, 1), 1)),
    );
    return {
        x: (width - bounds.width * zoom) / 2 - bounds.x * zoom,
        y: (height - bounds.height * zoom) / 2 - bounds.y * zoom,
        zoom,
    };
}
