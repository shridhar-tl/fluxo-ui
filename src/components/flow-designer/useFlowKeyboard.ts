import React, { MutableRefObject, useCallback } from 'react';
import { FlowId, FlowLayoutMode, FlowPoint, FlowSelection, FlowViewport } from './flow-types';
import { isEditableTarget } from './flow-utils';

interface FlowKeyboardOptions {
    blocked: boolean;
    readOnly: boolean;
    layout: FlowLayoutMode;
    snapToGrid: boolean;
    gridSize: number;
    selectionRef: MutableRefObject<FlowSelection>;
    undo: () => void;
    redo: () => void;
    selectAll: () => void;
    clearSelection: () => void;
    copySelection: () => void;
    paste: () => void;
    duplicateNodes: (ids: FlowId[]) => void;
    deleteSelection: () => void;
    openInspectorFor: (id: FlowId) => void;
    zoomIn: () => void;
    zoomOut: () => void;
    resetZoom: () => void;
    fitView: () => void;
    nudgeSelection: (dx: number, dy: number) => void;
    setViewport: (updater: (current: FlowViewport) => FlowViewport) => void;
}

const arrowDirections: Record<string, FlowPoint> = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
};

const panelSelector = '.eui-flow-inspector, .eui-flow-palette';

export function useFlowKeyboard({
    blocked,
    readOnly,
    layout,
    snapToGrid,
    gridSize,
    selectionRef,
    undo,
    redo,
    selectAll,
    clearSelection,
    copySelection,
    paste,
    duplicateNodes,
    deleteSelection,
    openInspectorFor,
    zoomIn,
    zoomOut,
    resetZoom,
    fitView,
    nudgeSelection,
    setViewport,
}: FlowKeyboardOptions) {
    return useCallback(
        (event: React.KeyboardEvent) => {
            if (blocked || isEditableTarget(event.target)) return;
            const mod = event.ctrlKey || event.metaKey;
            const key = event.key.toLowerCase();
            if ((event.target as HTMLElement).closest(panelSelector) && !(mod && (key === 'z' || key === 'y'))) return;
            const hasNodes = selectionRef.current.nodeIds.length > 0;
            const editable = !readOnly;

            if (mod && key === 'z' && editable) {
                event.preventDefault();
                if (event.shiftKey) redo();
                else undo();
                return;
            }
            if (mod && key === 'y' && editable) {
                event.preventDefault();
                redo();
                return;
            }
            if (mod && key === 'a') {
                event.preventDefault();
                selectAll();
                return;
            }
            if (mod && key === 'c') {
                copySelection();
                return;
            }
            if (mod && key === 'v' && editable) {
                event.preventDefault();
                paste();
                return;
            }
            if (mod && key === 'd' && editable) {
                event.preventDefault();
                if (hasNodes) duplicateNodes(selectionRef.current.nodeIds);
                return;
            }
            if ((event.key === 'Delete' || event.key === 'Backspace') && editable) {
                event.preventDefault();
                deleteSelection();
                return;
            }
            if (event.key === 'Escape') {
                clearSelection();
                return;
            }
            if (event.key === 'Enter') {
                const nodeId = (event.target as HTMLElement).getAttribute('data-flow-node-id');
                if (nodeId) {
                    event.preventDefault();
                    openInspectorFor(nodeId);
                }
                return;
            }
            if (mod) return;
            if (event.key === '+' || event.key === '=') {
                event.preventDefault();
                zoomIn();
                return;
            }
            if (event.key === '-' || event.key === '_') {
                event.preventDefault();
                zoomOut();
                return;
            }
            if (event.key === '0') {
                event.preventDefault();
                resetZoom();
                return;
            }
            if (key === 'f') {
                event.preventDefault();
                fitView();
                return;
            }
            const arrow = arrowDirections[event.key];
            if (!arrow) return;
            event.preventDefault();
            if (hasNodes && editable && layout === 'free') {
                const step = (snapToGrid ? gridSize : 10) * (event.shiftKey ? 5 : 1);
                nudgeSelection(arrow.x * step, arrow.y * step);
                return;
            }
            const step = event.shiftKey ? 200 : 60;
            setViewport((current) => ({ ...current, x: current.x - arrow.x * step, y: current.y - arrow.y * step }));
        },
        [
            blocked,
            readOnly,
            layout,
            snapToGrid,
            gridSize,
            selectionRef,
            undo,
            redo,
            selectAll,
            clearSelection,
            copySelection,
            paste,
            duplicateNodes,
            deleteSelection,
            openInspectorFor,
            zoomIn,
            zoomOut,
            resetZoom,
            fitView,
            nudgeSelection,
            setViewport,
        ],
    );
}

export default useFlowKeyboard;
