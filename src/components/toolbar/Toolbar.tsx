import React, { useMemo, useRef } from 'react';

import cn from 'classnames';

import { MoreHorizontalIcon } from '../../assets/icons';
import { ToolbarContext } from './toolbar-context';
import type { ToolbarContextValue, ToolbarItem, ToolbarProps } from './toolbar-types';
import { itemIdAttribute, tidyMenuEntries, toMenuEntries } from './toolbar-utils';
import { ToolbarEntry } from './ToolbarEntry';
import { ToolbarMenuButton } from './ToolbarMenuButton';
import { useToolbarOverflow } from './use-toolbar-overflow';
import { useToolbarRoving } from './use-toolbar-roving';
import '../eui-base.scss';
import './toolbar.scss';

const entryTypeClass = (item: ToolbarItem): string | undefined => {
    if (item.type === 'spacer') return 'eui-toolbar-entry-spacer';
    if (item.type === 'separator') return 'eui-toolbar-entry-separator';
    return undefined;
};

const Toolbar: React.FC<ToolbarProps> = ({
    items,
    children,
    orientation = 'horizontal',
    size = 'md',
    appearance = 'outlined',
    overflow = 'wrap',
    labelPlacement = 'end',
    showTooltips = true,
    loop = true,
    fullWidth = true,
    disabled = false,
    start,
    end,
    overflowLabel = 'More actions',
    overflowIcon,
    ariaLabel,
    ariaLabelledBy,
    id,
    className,
}) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const moreRef = useRef<HTMLDivElement>(null);

    const overflowMode = overflow === 'menu' && !items ? 'scroll' : overflow;
    const overflowedIds = useToolbarOverflow(listRef, moreRef, items, overflowMode === 'menu', orientation);
    const { handleFocus, handleKeyDown } = useToolbarRoving(rootRef, orientation, loop);

    const contextValue = useMemo<ToolbarContextValue>(
        () => ({ orientation, size, labelPlacement, showTooltips, disabled }),
        [orientation, size, labelPlacement, showTooltips, disabled],
    );

    const overflowEntries = useMemo(() => {
        if (!items || !overflowedIds.length) return [];
        const hidden = new Set(overflowedIds);
        return tidyMenuEntries(items.filter((item) => hidden.has(item.id)).flatMap(toMenuEntries));
    }, [items, overflowedIds]);

    const overflowedSet = useMemo(() => new Set(overflowedIds), [overflowedIds]);

    return (
        <ToolbarContext.Provider value={contextValue}>
            <div
                ref={rootRef}
                id={id}
                role="toolbar"
                aria-orientation={orientation}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledBy}
                aria-disabled={disabled || undefined}
                className={cn(
                    'eui-toolbar',
                    `eui-toolbar-${orientation}`,
                    `eui-toolbar-size-${size}`,
                    `eui-toolbar-appearance-${appearance}`,
                    `eui-toolbar-overflow-${overflowMode}`,
                    {
                        'eui-toolbar-full-width': fullWidth,
                        'eui-toolbar-disabled': disabled,
                    },
                    className,
                )}
                onFocus={handleFocus}
                onKeyDown={handleKeyDown}
            >
                {start && <div className="eui-toolbar-start">{start}</div>}
                <div ref={listRef} className="eui-toolbar-list">
                    {items
                        ? items
                              .filter((item) => !item.hidden)
                              .map((item) => (
                                  <div
                                      key={item.id}
                                      {...{ [itemIdAttribute]: item.id }}
                                      className={cn('eui-toolbar-entry', entryTypeClass(item), {
                                          'eui-toolbar-entry-overflowed': overflowedSet.has(item.id),
                                      })}
                                  >
                                      <ToolbarEntry item={item} />
                                  </div>
                              ))
                        : children}
                    {overflowEntries.length > 0 && (
                        <div ref={moreRef} className="eui-toolbar-entry eui-toolbar-more">
                            <ToolbarMenuButton
                                label={overflowLabel}
                                icon={overflowIcon ?? MoreHorizontalIcon}
                                showLabel={false}
                                showCaret={false}
                                placement={orientation === 'vertical' ? 'bottom-start' : 'bottom-end'}
                                entries={overflowEntries}
                            />
                        </div>
                    )}
                </div>
                {end && <div className="eui-toolbar-end">{end}</div>}
            </div>
        </ToolbarContext.Provider>
    );
};

export { Toolbar };
