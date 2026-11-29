import type { ComponentType, MouseEvent, ReactElement, ReactNode, SVGProps } from 'react';

export type ToolbarIcon = ComponentType<SVGProps<SVGSVGElement>> | ReactElement;
export type ToolbarOrientation = 'horizontal' | 'vertical';
export type ToolbarSize = 'sm' | 'md' | 'lg';
export type ToolbarAppearance = 'plain' | 'outlined' | 'filled' | 'elevated' | 'floating';
export type ToolbarOverflow = 'wrap' | 'scroll' | 'menu';
export type ToolbarLabelPlacement = 'end' | 'bottom';
export type ToolbarButtonVariant = 'default' | 'primary' | 'danger';
export type ToolbarMenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface ToolbarMenuEntry {
    id: string;
    label: string;
    type?: 'item' | 'checkbox' | 'radio' | 'separator' | 'heading';
    icon?: ToolbarIcon;
    shortcut?: string;
    checked?: boolean;
    disabled?: boolean;
    danger?: boolean;
    onSelect?: () => void;
}

export interface ToolbarToggleOption {
    value: string;
    label: string;
    icon?: ToolbarIcon;
    shortcut?: string;
    disabled?: boolean;
}

interface ToolbarItemBase {
    id: string;
    disabled?: boolean;
    hidden?: boolean;
    pinned?: boolean;
    className?: string;
}

export interface ToolbarButtonItem extends ToolbarItemBase {
    type?: 'button';
    label: string;
    icon?: ToolbarIcon;
    shortcut?: string;
    tooltip?: ReactNode | false;
    showLabel?: boolean;
    variant?: ToolbarButtonVariant;
    badge?: ReactNode;
    onClick?: () => void;
}

export interface ToolbarToggleItem extends ToolbarItemBase {
    type: 'toggle';
    label: string;
    icon?: ToolbarIcon;
    shortcut?: string;
    tooltip?: ReactNode | false;
    showLabel?: boolean;
    pressed: boolean;
    onPressedChange: (pressed: boolean) => void;
}

export interface ToolbarToggleGroupSingleItem extends ToolbarItemBase {
    type: 'toggle-group';
    selection?: 'single';
    label: string;
    options: ToolbarToggleOption[];
    showLabels?: boolean;
    allowEmpty?: boolean;
    value: string | null;
    onValueChange: (value: string | null) => void;
}

export interface ToolbarToggleGroupMultipleItem extends ToolbarItemBase {
    type: 'toggle-group';
    selection: 'multiple';
    label: string;
    options: ToolbarToggleOption[];
    showLabels?: boolean;
    value: string[];
    onValueChange: (value: string[]) => void;
}

export type ToolbarToggleGroupItem = ToolbarToggleGroupSingleItem | ToolbarToggleGroupMultipleItem;

export interface ToolbarMenuItem extends ToolbarItemBase {
    type: 'menu';
    label: string;
    icon?: ToolbarIcon;
    tooltip?: ReactNode | false;
    showLabel?: boolean;
    entries: ToolbarMenuEntry[];
}

export interface ToolbarSeparatorItem {
    type: 'separator';
    id: string;
    hidden?: boolean;
}

export interface ToolbarSpacerItem {
    type: 'spacer';
    id: string;
    hidden?: boolean;
}

export interface ToolbarTextItem {
    type: 'text';
    id: string;
    text: ReactNode;
    hidden?: boolean;
    pinned?: boolean;
    className?: string;
}

export interface ToolbarCustomItem {
    type: 'custom';
    id: string;
    render: () => ReactNode;
    overflowEntries?: ToolbarMenuEntry[];
    hidden?: boolean;
    pinned?: boolean;
    className?: string;
}

export type ToolbarItem =
    | ToolbarButtonItem
    | ToolbarToggleItem
    | ToolbarToggleGroupItem
    | ToolbarMenuItem
    | ToolbarSeparatorItem
    | ToolbarSpacerItem
    | ToolbarTextItem
    | ToolbarCustomItem;

export interface ToolbarProps {
    items?: ToolbarItem[];
    children?: ReactNode;
    orientation?: ToolbarOrientation;
    size?: ToolbarSize;
    appearance?: ToolbarAppearance;
    overflow?: ToolbarOverflow;
    labelPlacement?: ToolbarLabelPlacement;
    showTooltips?: boolean;
    loop?: boolean;
    fullWidth?: boolean;
    disabled?: boolean;
    start?: ReactNode;
    end?: ReactNode;
    overflowLabel?: string;
    overflowIcon?: ToolbarIcon;
    ariaLabel?: string;
    ariaLabelledBy?: string;
    id?: string;
    className?: string;
}

export interface ToolbarButtonProps {
    label: string;
    icon?: ToolbarIcon;
    shortcut?: string;
    tooltip?: ReactNode | false;
    showLabel?: boolean;
    variant?: ToolbarButtonVariant;
    pressed?: boolean;
    badge?: ReactNode;
    disabled?: boolean;
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    className?: string;
    id?: string;
}

export interface ToolbarToggleGroupSingleProps {
    selection?: 'single';
    label: string;
    options: ToolbarToggleOption[];
    showLabels?: boolean;
    allowEmpty?: boolean;
    disabled?: boolean;
    value: string | null;
    onValueChange: (value: string | null) => void;
    className?: string;
}

export interface ToolbarToggleGroupMultipleProps {
    selection: 'multiple';
    label: string;
    options: ToolbarToggleOption[];
    showLabels?: boolean;
    disabled?: boolean;
    value: string[];
    onValueChange: (value: string[]) => void;
    className?: string;
}

export type ToolbarToggleGroupProps = ToolbarToggleGroupSingleProps | ToolbarToggleGroupMultipleProps;

export interface ToolbarMenuButtonProps {
    label: string;
    entries: ToolbarMenuEntry[];
    icon?: ToolbarIcon;
    tooltip?: ReactNode | false;
    showLabel?: boolean;
    showCaret?: boolean;
    disabled?: boolean;
    placement?: ToolbarMenuPlacement;
    className?: string;
    id?: string;
}

export interface ToolbarGroupProps {
    label?: string;
    children: ReactNode;
    attached?: boolean;
    className?: string;
}

export interface ToolbarControlProps {
    children: ReactNode;
    grow?: boolean;
    className?: string;
}

export interface ToolbarTextProps {
    children: ReactNode;
    className?: string;
}

export interface ToolbarSeparatorProps {
    className?: string;
}

export interface ToolbarSpacerProps {
    className?: string;
}

export interface ToolbarContextValue {
    orientation: ToolbarOrientation;
    size: ToolbarSize;
    labelPlacement: ToolbarLabelPlacement;
    showTooltips: boolean;
    disabled: boolean;
}
