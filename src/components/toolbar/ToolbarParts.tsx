import React, { memo } from 'react';

import cn from 'classnames';

import { useToolbarContext } from './toolbar-context';
import type { ToolbarGroupProps, ToolbarControlProps, ToolbarSeparatorProps, ToolbarSpacerProps, ToolbarTextProps } from './toolbar-types';
import { slotAttribute } from './toolbar-utils';
import '../eui-base.scss';
import './toolbar.scss';

const slotProps = { [slotAttribute]: 'true' };

const ToolbarGroupInner: React.FC<ToolbarGroupProps> = ({ label, children, attached = false, className }) => (
    <div role="group" aria-label={label} className={cn('eui-toolbar-group', { 'eui-toolbar-group-attached': attached }, className)}>
        {children}
    </div>
);

const ToolbarSeparatorInner: React.FC<ToolbarSeparatorProps> = ({ className }) => {
    const { orientation } = useToolbarContext();
    return (
        <div
            role="separator"
            aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
            className={cn('eui-toolbar-separator', className)}
        />
    );
};

const ToolbarSpacerInner: React.FC<ToolbarSpacerProps> = ({ className }) => <div aria-hidden="true" className={cn('eui-toolbar-spacer', className)} />;

const ToolbarTextInner: React.FC<ToolbarTextProps> = ({ children, className }) => <div className={cn('eui-toolbar-text', className)}>{children}</div>;

const ToolbarControlInner: React.FC<ToolbarControlProps> = ({ children, grow = false, className }) => (
    <div {...slotProps} className={cn('eui-toolbar-control', { 'eui-toolbar-control-grow': grow }, className)}>
        {children}
    </div>
);

export const ToolbarGroup = memo(ToolbarGroupInner);
export const ToolbarSeparator = memo(ToolbarSeparatorInner);
export const ToolbarSpacer = memo(ToolbarSpacerInner);
export const ToolbarText = memo(ToolbarTextInner);
export const ToolbarControl = memo(ToolbarControlInner);
