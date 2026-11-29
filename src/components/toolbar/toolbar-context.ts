import { createContext, useContext } from 'react';

import type { ToolbarContextValue } from './toolbar-types';

const defaultToolbarContext: ToolbarContextValue = {
    orientation: 'horizontal',
    size: 'md',
    labelPlacement: 'end',
    showTooltips: true,
    disabled: false,
};

export const ToolbarContext = createContext<ToolbarContextValue>(defaultToolbarContext);

export const useToolbarContext = (): ToolbarContextValue => useContext(ToolbarContext);
