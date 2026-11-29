import { memo, ReactNode } from 'react';
import { FitViewIcon, MinimapIcon, MinusIcon, PanelLeftIcon, PanelRightIcon, PlusIcon, RedoIcon, TidyLayoutIcon, UndoIcon } from '../../assets/icons';
import { Button } from '../Button';
import { FlowToolbarContext } from './flow-types';

interface FlowToolbarProps {
    context: FlowToolbarContext;
    readOnly: boolean;
    showTidy: boolean;
    minimapVisible: boolean;
    showPaletteToggle: boolean;
    showInspectorToggle: boolean;
    paletteOpen: boolean;
    inspectorOpen: boolean;
    start?: ReactNode | ((context: FlowToolbarContext) => ReactNode);
    end?: ReactNode | ((context: FlowToolbarContext) => ReactNode);
    onResetZoom: () => void;
    onTidy: () => void;
    onToggleMinimap: () => void;
    onTogglePalette: () => void;
    onToggleInspector: () => void;
}

function renderSlot(slot: FlowToolbarProps['start'], context: FlowToolbarContext): ReactNode {
    if (!slot) return null;
    return typeof slot === 'function' ? slot(context) : slot;
}

function FlowToolbar({
    context,
    readOnly,
    showTidy,
    minimapVisible,
    showPaletteToggle,
    showInspectorToggle,
    paletteOpen,
    inspectorOpen,
    start,
    end,
    onResetZoom,
    onTidy,
    onToggleMinimap,
    onTogglePalette,
    onToggleInspector,
}: FlowToolbarProps) {
    const startContent = renderSlot(start, context);
    const endContent = renderSlot(end, context);

    return (
        <div className="eui-flow-toolbar" role="toolbar" aria-label="Flow designer tools" data-flow-nodrag="true">
            {showPaletteToggle && (
                <Button
                    leftIcon={PanelLeftIcon}
                    size="sm"
                    layout="plain"
                    ariaLabel={paletteOpen ? 'Hide steps panel' : 'Show steps panel'}
                    title="Steps"
                    className={paletteOpen ? 'eui-flow-toolbar-active' : undefined}
                    onClick={onTogglePalette}
                />
            )}
            {startContent && <div className="eui-flow-toolbar-group">{startContent}</div>}
            <div className="eui-flow-toolbar-group">
                <Button leftIcon={MinusIcon} size="sm" layout="plain" ariaLabel="Zoom out" title="Zoom out" onClick={context.zoomOut} />
                <Button
                    size="sm"
                    layout="plain"
                    className="eui-flow-zoom-label"
                    label={`${Math.round(context.zoom * 100)}%`}
                    ariaLabel={`Zoom ${Math.round(context.zoom * 100)} percent, reset to 100 percent`}
                    title="Reset zoom"
                    onClick={onResetZoom}
                />
                <Button leftIcon={PlusIcon} size="sm" layout="plain" ariaLabel="Zoom in" title="Zoom in" onClick={context.zoomIn} />
                <Button leftIcon={FitViewIcon} size="sm" layout="plain" ariaLabel="Fit to screen" title="Fit to screen" onClick={context.fitView} />
            </div>
            {!readOnly && (
                <div className="eui-flow-toolbar-group">
                    <Button leftIcon={UndoIcon} size="sm" layout="plain" ariaLabel="Undo" title="Undo" disabled={!context.canUndo} onClick={context.undo} />
                    <Button leftIcon={RedoIcon} size="sm" layout="plain" ariaLabel="Redo" title="Redo" disabled={!context.canRedo} onClick={context.redo} />
                    {showTidy && <Button leftIcon={TidyLayoutIcon} size="sm" layout="plain" ariaLabel="Tidy up layout" title="Tidy up" onClick={onTidy} />}
                </div>
            )}
            <div className="eui-flow-toolbar-group">
                <Button
                    leftIcon={MinimapIcon}
                    size="sm"
                    layout="plain"
                    ariaLabel={minimapVisible ? 'Hide minimap' : 'Show minimap'}
                    title="Minimap"
                    className={minimapVisible ? 'eui-flow-toolbar-active' : undefined}
                    onClick={onToggleMinimap}
                />
                {showInspectorToggle && (
                    <Button
                        leftIcon={PanelRightIcon}
                        size="sm"
                        layout="plain"
                        ariaLabel={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
                        title="Inspector"
                        className={inspectorOpen ? 'eui-flow-toolbar-active' : undefined}
                        onClick={onToggleInspector}
                    />
                )}
            </div>
            {endContent && <div className="eui-flow-toolbar-group">{endContent}</div>}
        </div>
    );
}

export default memo(FlowToolbar);
