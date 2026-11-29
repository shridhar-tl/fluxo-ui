import { ToolbarToggleGroup, Toolbar } from '../../../src/components/toolbar';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const toolbarToggleGroupSsr: SsrSuite = {
    component: 'ToolbarToggleGroup',
    cases: [
        {
            name: 'renders with its default props',
            render: () => <Toolbar ariaLabel="Alignment"><ToolbarToggleGroup label="Align" options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]} value="left" onValueChange={noop} /></Toolbar>,
            contains: ['eui-toolbar'],
        },
    ],
};
