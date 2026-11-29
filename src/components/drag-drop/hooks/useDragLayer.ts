import { getActiveDrag } from '../core/registry';
import type { ActiveDrag } from '../core/types';
import { useGlobalDndStore } from './useSyncExternal';

export interface DragLayerState {
    isDragging: boolean;
    item: ActiveDrag['item'] | null;
    point: { x: number; y: number } | null;
    offset: { x: number; y: number } | null;
    path: 'html5' | 'pointer' | null;
}

const idleState: DragLayerState = { isDragging: false, item: null, point: null, offset: null, path: null };

let cachedSource: ActiveDrag | null = null;
let cachedState: DragLayerState = idleState;

function getDragLayerSnapshot(): DragLayerState {
    const active = getActiveDrag();
    if (!active) {
        cachedSource = null;
        cachedState = idleState;
        return idleState;
    }
    if (active !== cachedSource) {
        cachedSource = active;
        cachedState = {
            isDragging: true,
            item: active.item,
            point: active.currentPoint,
            offset: active.offsetWithinSource,
            path: active.path,
        };
    }
    return cachedState;
}

export function useDragLayer(): DragLayerState {
    return useGlobalDndStore(getDragLayerSnapshot);
}
