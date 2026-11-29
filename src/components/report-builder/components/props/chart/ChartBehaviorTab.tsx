import React from 'react';

import type { ChartComponentProps, ReportComponent, VariableConfig } from '../../../report-definition-types';
import { CollapsibleSection } from '../CollapsibleCard';
import { ComponentVariablesEditor } from '../ComponentVariablesEditor';
import { ExpressionField } from '../ExpressionField';
import type { ChartUpdate } from './chart-panel-options';

interface ChartBehaviorTabProps {
    component: ReportComponent;
    p: ChartComponentProps;
    update: ChartUpdate;
    updateStyles: (patch: Record<string, unknown>) => void;
    onVariablesChange: (variables: VariableConfig[]) => void;
}

export const ChartBehaviorTab: React.FC<ChartBehaviorTabProps> = ({ component, p, update, updateStyles, onVariablesChange }) => {
    const styles = component.styles as { visible?: string | boolean };
    const visible = typeof styles.visible === 'string' ? styles.visible : '';

    return (
        <>
            <CollapsibleSection title="Click to drill through" defaultOpen>
                <ExpressionField
                    label="Write the clicked item to variable"
                    value={p.onDrillThrough ?? ''}
                    onChange={(v) => update({ onDrillThrough: v || undefined })}
                    placeholder="variableName"
                    expectedReturnType="string"
                    hint="Clicking a bar, point or slice stores its row in this variable so other components can filter on it."
                />
            </CollapsibleSection>
            <CollapsibleSection title="Visibility" defaultOpen>
                <ExpressionField
                    label="Show when"
                    value={visible}
                    onChange={(v) => updateStyles({ visible: v ? v : undefined })}
                    placeholder="=Parameters.showChart"
                    expectedReturnType="boolean"
                    hint="Leave blank to always show the chart."
                />
                <ExpressionField
                    label="Hide when"
                    value={p.hidden ?? ''}
                    onChange={(v) => update({ hidden: v || undefined })}
                    placeholder="=Count(Datasources.orders) == 0"
                    expectedReturnType="boolean"
                    hint="Hides the chart whenever the expression is true."
                />
            </CollapsibleSection>
            <ComponentVariablesEditor
                title="Component variables"
                description="Scoped to this chart. Drill-through can write to these names as well as to report variables."
                variables={component.variables}
                onChange={onVariablesChange}
            />
        </>
    );
};
