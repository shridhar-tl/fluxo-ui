import { MutableRefObject, useEffect } from 'react';
import { getActiveDrag } from '../drag-drop/core/registry';
import { useGlobalDndStore } from '../drag-drop/hooks/useSyncExternal';
import { flowNodeDragType } from './FlowNodeView';
import { flowPaletteDragType } from './FlowPaletteItem';

interface FlowDragAwarenessProps {
    rootRef: MutableRefObject<HTMLDivElement | null>;
}

const isFlowDragActive = () => {
    const itemType = getActiveDrag()?.item.itemType;
    return itemType === flowPaletteDragType || itemType === flowNodeDragType;
};

function FlowDragAwareness({ rootRef }: FlowDragAwarenessProps) {
    const active = useGlobalDndStore(isFlowDragActive);

    useEffect(() => {
        rootRef.current?.classList.toggle('eui-flow-designer-dragging', active);
    }, [active, rootRef]);

    return null;
}

export default FlowDragAwareness;
