import { ColumnResizer } from '../../../src/components/column-resizer';
import type { SsrSuite } from '../ssr-harness';

const noop = () => undefined;

export const columnResizerSsr: SsrSuite = {
    component: 'ColumnResizer',
    cases: [
        {
            name: 'renders with its default props',
            render: () => (
                <table>
                    <thead>
                        <tr>
                            <th>
                                Summary
                                <ColumnResizer label="Resize Summary column" onResizeEnd={noop} />
                            </th>
                        </tr>
                    </thead>
                </table>
            ),
            contains: ['eui-column-resizer', 'Resize Summary column'],
        },
        {
            name: 'renders with limits and a reset handler',
            render: () => <ColumnResizer label="Resize Key column" minWidth={60} maxWidth={480} onResizeEnd={noop} onReset={noop} />,
            contains: ['aria-valuemin="60"', 'aria-valuemax="480"'],
        },
    ],
};
