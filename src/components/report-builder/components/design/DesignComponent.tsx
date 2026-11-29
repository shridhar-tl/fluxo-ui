import React, { useState } from 'react';

import classNames from 'classnames';

import {
    ArrowDownIcon,
    ArrowUpIcon,
    CopyIcon,
    TrashIcon,
} from '../../../../assets/icons';
import { useReportBuilderContext } from '../../report-builder-context';
import type { ReportComponent } from '../../report-definition-types';
import { CanvasDesign } from './CanvasDesign';
import { ChartDesign } from './ChartDesign';
import { ColumnsDesign } from './ColumnsDesign';
import { getComponentTypeLabel } from './component-type-labels';
import { HeaderDesign } from './HeaderDesign';
import { HorizontalLineDesign } from './HorizontalLineDesign';
import { ImageDesign } from './ImageDesign';
import { PluginDesign } from './PluginDesign';
import { RepeaterDesign } from './RepeaterDesign';
import { SubReportDesign } from './SubReportDesign';
import { TabDesign } from './TabDesign';
import { TableDesign } from './TableDesign';
import { TextDesign } from './TextDesign';

interface DesignComponentProps {
    component: ReportComponent;
    index: number;
    total: number;
    selected: boolean;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    onMoveUp: () => void;
    onMoveDown: () => void;
    isFirst: boolean;
    isLast: boolean;
    onContainerDrop: (e: React.DragEvent, containerId: string, insertIndex: number) => void;
    selectedId: string | null;
    onSelectNested: (id: string) => void;
    onDeleteNested: (id: string) => void;
    onDuplicateNested: (id: string) => void;
}

function renderDesignContent(
    comp: ReportComponent,
    onContainerDrop: (e: React.DragEvent, containerId: string, insertIndex: number) => void,
    selectedId: string | null,
    onSelectNested: (id: string) => void,
    onDeleteNested: (id: string) => void,
    onDuplicateNested: (id: string) => void,
): React.ReactNode {
    switch (comp.type) {
        case 'header':
            return <HeaderDesign component={comp} />;
        case 'text':
            return <TextDesign component={comp} />;
        case 'image':
            return <ImageDesign component={comp} />;
        case 'horizontal-line':
            return <HorizontalLineDesign component={comp} />;
        case 'columns':
            return (
                <ColumnsDesign
                    component={comp}
                    onContainerDrop={onContainerDrop}
                    selectedId={selectedId}
                    onSelectNested={onSelectNested}
                    onDeleteNested={onDeleteNested}
                    onDuplicateNested={onDuplicateNested}
                />
            );
        case 'tab':
            return (
                <TabDesign
                    component={comp}
                    onContainerDrop={onContainerDrop}
                    selectedId={selectedId}
                    onSelectNested={onSelectNested}
                    onDeleteNested={onDeleteNested}
                    onDuplicateNested={onDuplicateNested}
                />
            );
        case 'repeater':
            return (
                <RepeaterDesign
                    component={comp}
                    onContainerDrop={onContainerDrop}
                    selectedId={selectedId}
                    onSelectNested={onSelectNested}
                    onDeleteNested={onDeleteNested}
                    onDuplicateNested={onDuplicateNested}
                />
            );
        case 'table':
            return <TableDesign component={comp} />;
        case 'canvas':
            return (
                <CanvasDesign
                    component={comp}
                    selectedId={selectedId}
                    onSelectNested={onSelectNested}
                    onDeleteNested={onDeleteNested}
                    onDuplicateNested={onDuplicateNested}
                />
            );
        case 'sub-report':
            return <SubReportDesign component={comp} />;
        case 'chart-bar':
        case 'chart-horizontal-bar':
        case 'chart-stacked-bar':
        case 'chart-line':
        case 'chart-area':
        case 'chart-pie':
        case 'chart-donut':
        case 'chart-polar-area':
        case 'chart-radar':
        case 'chart-scatter':
        case 'chart-bubble':
            return <ChartDesign component={comp} />;
        default:
            return <PluginDesign component={comp} />;
    }
}

export const DesignComponent: React.FC<DesignComponentProps> = ({
    component,
    index,
    total,
    selected,
    onSelect,
    onDelete,
    onDuplicate,
    onMoveUp,
    onMoveDown,
    isFirst,
    isLast,
    onContainerDrop,
    selectedId,
    onSelectNested,
    onDeleteNested,
    onDuplicateNested,
}) => {
    const [hovered, setHovered] = useState(false);
    const showControls = selected || hovered;
    const { componentPlugins } = useReportBuilderContext();
    const typeLabel = getComponentTypeLabel(component.type) ?? componentPlugins.find((p) => p.type === component.type)?.label ?? component.type;

    return (
        <div
            className={classNames('eui-rb-design-comp', { selected, hovered })}
            onClick={(e) => { e.stopPropagation(); onSelect(component.id); }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData(
                    'application/rb-component-move',
                    JSON.stringify({ id: component.id, fromIndex: index }),
                );
                e.dataTransfer.setData(`application/rb-type-${component.type}`, '1');
                e.dataTransfer.effectAllowed = 'move';
            }}
            role="treeitem"
            aria-selected={selected}
            aria-label={`${typeLabel} component`}
            aria-posinset={index + 1}
            aria-setsize={total}
            tabIndex={selected ? 0 : -1}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(component.id); }
                if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onDelete(component.id); }
                if (e.key === 'ArrowUp' && !isFirst) { e.preventDefault(); onMoveUp(); }
                if (e.key === 'ArrowDown' && !isLast) { e.preventDefault(); onMoveDown(); }
                if (e.key === 'd' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onDuplicate(component.id); }
            }}
        >
            {showControls && (
                <div className="eui-rb-design-comp-type-label" aria-hidden="true">
                    {typeLabel}
                </div>
            )}

            <div className="eui-rb-design-comp-content">
                {renderDesignContent(component, onContainerDrop, selectedId, onSelectNested, onDeleteNested, onDuplicateNested)}
            </div>

            {showControls && (
                <div className="eui-rb-design-comp-toolbar" role="toolbar" aria-label={`${typeLabel} actions`}>
                    <button
                        className="eui-rb-design-comp-toolbar-btn"
                        onClick={(e) => { e.stopPropagation(); onMoveUp(); }}
                        disabled={isFirst}
                        title="Move up"
                        aria-label="Move component up"
                    >
                        <ArrowUpIcon aria-hidden="true" />
                    </button>
                    <button
                        className="eui-rb-design-comp-toolbar-btn"
                        onClick={(e) => { e.stopPropagation(); onMoveDown(); }}
                        disabled={isLast}
                        title="Move down"
                        aria-label="Move component down"
                    >
                        <ArrowDownIcon aria-hidden="true" />
                    </button>
                    <div className="eui-rb-design-comp-toolbar-divider" />
                    <button
                        className="eui-rb-design-comp-toolbar-btn"
                        onClick={(e) => { e.stopPropagation(); onDuplicate(component.id); }}
                        title="Duplicate"
                        aria-label="Duplicate component"
                    >
                        <CopyIcon aria-hidden="true" />
                    </button>
                    <button
                        className="eui-rb-design-comp-toolbar-btn danger"
                        onClick={(e) => { e.stopPropagation(); onDelete(component.id); }}
                        title="Delete"
                        aria-label="Delete component"
                    >
                        <TrashIcon aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
};
